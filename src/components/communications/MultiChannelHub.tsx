import { useState, useEffect } from 'react';
import { projectId } from '../../utils/supabase/info';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Phone, Mail, MessageSquare, Send, Filter } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface MultiChannelHubProps {
  session: any;
  profile: any;
}

export default function MultiChannelHub({ session, profile }: MultiChannelHubProps) {
  const [interactions, setInteractions] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [channelFilter, setChannelFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    recipientType: 'client',
    recipientId: '',
    channel: 'email',
    subject: '',
    message: '',
    phoneNumber: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [interactionsRes, clientsRes, leadsRes] = await Promise.all([
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/interactions`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          }
        ),
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/clients`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          }
        ),
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/leads`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          }
        ),
      ]);

      const interactionsData = await interactionsRes.json();
      const clientsData = await clientsRes.json();
      const leadsData = await leadsRes.json();

      setInteractions(interactionsData.interactions || []);
      setClients(clientsData.clients || []);
      setLeads(leadsData.leads || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/interactions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            type: 'message',
            channel: formData.channel,
            clientId: formData.recipientType === 'client' ? formData.recipientId : null,
            leadId: formData.recipientType === 'lead' ? formData.recipientId : null,
            direction: 'outbound',
            subject: formData.subject,
            message: formData.message,
            phoneNumber: formData.phoneNumber,
            status: 'sent'
          }),
        }
      );

      if (!response.ok) throw new Error('Failed to send message');

      toast.success(`Message sent via ${formData.channel}`);
      setDialogOpen(false);
      setFormData({
        recipientType: 'client',
        recipientId: '',
        channel: 'email',
        subject: '',
        message: '',
        phoneNumber: ''
      });
      fetchData();
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const filteredInteractions = channelFilter === 'all'
    ? interactions
    : interactions.filter(i => i.channel === channelFilter);

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'voice':
        return <Phone className="w-5 h-5" />;
      case 'email':
        return <Mail className="w-5 h-5" />;
      case 'sms':
      case 'whatsapp':
        return <MessageSquare className="w-5 h-5" />;
      default:
        return <MessageSquare className="w-5 h-5" />;
    }
  };

  const getChannelColor = (channel: string) => {
    switch (channel) {
      case 'voice':
        return 'text-blue-600 bg-blue-50';
      case 'email':
        return 'text-purple-600 bg-purple-50';
      case 'sms':
        return 'text-green-600 bg-green-50';
      case 'whatsapp':
        return 'text-emerald-600 bg-emerald-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const recipients = formData.recipientType === 'client' ? clients : leads;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Multi-Channel Communication Hub</CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Send className="w-4 h-4 mr-2" />
                  New Message
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Send Message</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSendMessage} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="recipientType">Recipient Type</Label>
                      <Select
                        value={formData.recipientType}
                        onValueChange={(value) => setFormData({ ...formData, recipientType: value, recipientId: '' })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="client">Client</SelectItem>
                          <SelectItem value="lead">Lead</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="channel">Channel</Label>
                      <Select
                        value={formData.channel}
                        onValueChange={(value) => setFormData({ ...formData, channel: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="sms">SMS</SelectItem>
                          <SelectItem value="whatsapp">WhatsApp</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="recipientId">Recipient</Label>
                    <Select
                      value={formData.recipientId}
                      onValueChange={(value) => {
                        const recipient = recipients.find(r => r.id === value);
                        setFormData({
                          ...formData,
                          recipientId: value,
                          phoneNumber: recipient?.phone || ''
                        });
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a recipient" />
                      </SelectTrigger>
                      <SelectContent>
                        {recipients.map((recipient) => (
                          <SelectItem key={recipient.id} value={recipient.id}>
                            {recipient.name} - {recipient.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.channel === 'email' && (
                    <div>
                      <Label htmlFor="subject">Subject</Label>
                      <Input
                        id="subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="Email subject"
                      />
                    </div>
                  )}

                  {(formData.channel === 'sms' || formData.channel === 'whatsapp') && (
                    <div>
                      <Label htmlFor="phoneNumber">Phone Number</Label>
                      <Input
                        id="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                        placeholder="+1234567890"
                        required
                      />
                    </div>
                  )}

                  <div>
                    <Label htmlFor="message">Message *</Label>
                    <textarea
                      id="message"
                      className="w-full min-h-32 px-3 py-2 border border-gray-300 rounded-md"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Enter your message..."
                      required
                    />
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      <Send className="w-4 h-4 mr-2" />
                      Send Message
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <div className="flex items-center justify-between mb-4">
              <TabsList>
                <TabsTrigger value="all">All Channels</TabsTrigger>
                <TabsTrigger value="voice">Voice</TabsTrigger>
                <TabsTrigger value="email">Email</TabsTrigger>
                <TabsTrigger value="sms">SMS</TabsTrigger>
                <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="all">
              {/* Channel Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Phone className="w-6 h-6 text-blue-600" />
                    <div>
                      <p className="text-sm text-blue-600">Voice Calls</p>
                      <p className="text-blue-900">
                        {interactions.filter(i => i.channel === 'voice').length}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Mail className="w-6 h-6 text-purple-600" />
                    <div>
                      <p className="text-sm text-purple-600">Emails</p>
                      <p className="text-purple-900">
                        {interactions.filter(i => i.channel === 'email').length}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-6 h-6 text-green-600" />
                    <div>
                      <p className="text-sm text-green-600">SMS</p>
                      <p className="text-green-900">
                        {interactions.filter(i => i.channel === 'sms').length}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-emerald-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-6 h-6 text-emerald-600" />
                    <div>
                      <p className="text-sm text-emerald-600">WhatsApp</p>
                      <p className="text-emerald-900">
                        {interactions.filter(i => i.channel === 'whatsapp').length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactions List */}
              {interactions.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No interactions yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {interactions
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .slice(0, 20)
                    .map((interaction) => (
                      <div
                        key={interaction.id}
                        className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1">
                            <div className={`p-2 rounded-lg ${getChannelColor(interaction.channel)}`}>
                              {getChannelIcon(interaction.channel)}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="text-gray-900">
                                  {interaction.channel.toUpperCase()}
                                </p>
                                <Badge variant="outline">{interaction.direction}</Badge>
                                {interaction.sentiment && (
                                  <Badge
                                    variant={
                                      interaction.sentiment.overall === 'positive' ? 'default' :
                                      interaction.sentiment.overall === 'negative' ? 'destructive' : 'secondary'
                                    }
                                  >
                                    {interaction.sentiment.overall}
                                  </Badge>
                                )}
                              </div>
                              {interaction.subject && (
                                <p className="text-sm text-gray-600 mb-1">{interaction.subject}</p>
                              )}
                              {interaction.summary && (
                                <p className="text-sm text-gray-600">{interaction.summary}</p>
                              )}
                              <p className="text-xs text-gray-400 mt-2">
                                {new Date(interaction.createdAt).toLocaleString()} • by {interaction.createdBy}
                              </p>
                            </div>
                          </div>
                          {interaction.duration && (
                            <span className="text-sm text-gray-500">{interaction.duration}s</span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </TabsContent>

            {['voice', 'email', 'sms', 'whatsapp'].map((channel) => (
              <TabsContent key={channel} value={channel}>
                <div className="space-y-3">
                  {interactions
                    .filter(i => i.channel === channel)
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((interaction) => (
                      <div
                        key={interaction.id}
                        className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline">{interaction.direction}</Badge>
                              {interaction.sentiment && (
                                <Badge
                                  variant={
                                    interaction.sentiment.overall === 'positive' ? 'default' :
                                    interaction.sentiment.overall === 'negative' ? 'destructive' : 'secondary'
                                  }
                                >
                                  {interaction.sentiment.overall}
                                </Badge>
                              )}
                            </div>
                            {interaction.subject && (
                              <p className="text-sm text-gray-900 mb-1">{interaction.subject}</p>
                            )}
                            {interaction.summary && (
                              <p className="text-sm text-gray-600">{interaction.summary}</p>
                            )}
                            <p className="text-xs text-gray-400 mt-2">
                              {new Date(interaction.createdAt).toLocaleString()}
                            </p>
                          </div>
                          {interaction.duration && (
                            <span className="text-sm text-gray-500">{interaction.duration}s</span>
                          )}
                        </div>
                      </div>
                    ))}
                  {interactions.filter(i => i.channel === channel).length === 0 && (
                    <div className="text-center py-12">
                      <p className="text-gray-500">No {channel} interactions yet</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
