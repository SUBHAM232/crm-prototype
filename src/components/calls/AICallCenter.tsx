import { useState, useEffect } from 'react';
import { projectId } from '../../utils/supabase/info';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Phone, PhoneCall, Search, Clock, TrendingUp, PlayCircle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface AICallCenterProps {
  session: any;
  profile: any;
}

export default function AICallCenter({ session, profile }: AICallCenterProps) {
  const [calls, setCalls] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [scripts, setScripts] = useState<any[]>([]);
  const [selectedCall, setSelectedCall] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    recipientType: 'client',
    recipientId: '',
    phoneNumber: '',
    scriptId: '',
    purpose: 'information'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [callsRes, clientsRes, leadsRes, scriptsRes] = await Promise.all([
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/calls`,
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
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/call-scripts`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          }
        ),
      ]);

      const callsData = await callsRes.json();
      const clientsData = await clientsRes.json();
      const leadsData = await leadsRes.json();
      const scriptsData = await scriptsRes.json();

      setCalls(callsData.calls || []);
      setClients(clientsData.clients || []);
      setLeads(leadsData.leads || []);
      setScripts(scriptsData.scripts || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleInitiateCall = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/calls/initiate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) throw new Error('Failed to initiate call');

      toast.success('AI call initiated successfully');
      setDialogOpen(false);
      setFormData({
        recipientType: 'client',
        recipientId: '',
        phoneNumber: '',
        scriptId: '',
        purpose: 'information'
      });
      
      // Refresh calls after a short delay to get the completed call data
      setTimeout(() => fetchData(), 3000);
    } catch (error) {
      console.error('Error initiating call:', error);
      toast.error('Failed to initiate call');
    }
  };

  const viewCallDetails = async (callId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/calls/${callId}`,
        {
          headers: { Authorization: `Bearer ${session.access_token}` },
        }
      );
      const data = await response.json();
      setSelectedCall(data.call);
      setDetailsOpen(true);
    } catch (error) {
      console.error('Error fetching call details:', error);
      toast.error('Failed to fetch call details');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const recipients = formData.recipientType === 'client' ? clients : leads;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>AI Call Center</CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Phone className="w-4 h-4 mr-2" />
                  Initiate Call
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Initiate AI Call</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleInitiateCall} className="space-y-4">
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
                    <Label htmlFor="recipientId">Select Recipient</Label>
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

                  <div>
                    <Label htmlFor="phoneNumber">Phone Number *</Label>
                    <Input
                      id="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                      placeholder="+1234567890"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="scriptId">Call Script</Label>
                    <Select
                      value={formData.scriptId}
                      onValueChange={(value) => setFormData({ ...formData, scriptId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a script (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        {scripts.map((script) => (
                          <SelectItem key={script.id} value={script.id}>
                            {script.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="purpose">Call Purpose</Label>
                    <Select
                      value={formData.purpose}
                      onValueChange={(value) => setFormData({ ...formData, purpose: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="appointment">Appointment Confirmation</SelectItem>
                        <SelectItem value="feedback">Feedback Collection</SelectItem>
                        <SelectItem value="information">Information Sharing</SelectItem>
                        <SelectItem value="followup">Follow-up</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      <PhoneCall className="w-4 h-4 mr-2" />
                      Start Call
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600">Total Calls</p>
                  <p className="text-blue-900 mt-1">{calls.length}</p>
                </div>
                <Phone className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600">Completed</p>
                  <p className="text-green-900 mt-1">
                    {calls.filter(c => c.status === 'completed').length}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600">Avg. Duration</p>
                  <p className="text-purple-900 mt-1">
                    {calls.length > 0
                      ? `${Math.round(
                          calls.reduce((acc, c) => acc + (c.duration || 0), 0) / calls.length
                        )}s`
                      : '0s'}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>

          {calls.length === 0 ? (
            <div className="text-center py-12">
              <PhoneCall className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No calls yet. Initiate your first AI call!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {calls
                .sort((a, b) => new Date(b.initiatedAt).getTime() - new Date(a.initiatedAt).getTime())
                .map((call) => (
                  <div
                    key={call.id}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => viewCallDetails(call.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <PhoneCall className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="text-gray-900">{call.phoneNumber}</p>
                            <p className="text-sm text-gray-500">
                              {call.purpose} • {new Date(call.initiatedAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {call.sentiment && (
                          <Badge
                            variant={
                              call.sentiment.overall === 'positive' ? 'default' :
                              call.sentiment.overall === 'negative' ? 'destructive' : 'secondary'
                            }
                          >
                            {call.sentiment.overall}
                          </Badge>
                        )}
                        <Badge
                          variant={
                            call.status === 'completed' ? 'default' :
                            call.status === 'failed' ? 'destructive' : 'secondary'
                          }
                        >
                          {call.status}
                        </Badge>
                        {call.duration && (
                          <span className="text-sm text-gray-500">{call.duration}s</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Call Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Call Details</DialogTitle>
          </DialogHeader>
          {selectedCall && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Phone Number</Label>
                  <p className="text-gray-900 mt-1">{selectedCall.phoneNumber}</p>
                </div>
                <div>
                  <Label>Purpose</Label>
                  <p className="text-gray-900 mt-1 capitalize">{selectedCall.purpose}</p>
                </div>
                <div>
                  <Label>Status</Label>
                  <Badge className="mt-1">{selectedCall.status}</Badge>
                </div>
                <div>
                  <Label>Duration</Label>
                  <p className="text-gray-900 mt-1">{selectedCall.duration}s</p>
                </div>
                <div>
                  <Label>Initiated At</Label>
                  <p className="text-gray-900 mt-1">
                    {new Date(selectedCall.initiatedAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label>Initiated By</Label>
                  <p className="text-gray-900 mt-1">{selectedCall.initiatedBy}</p>
                </div>
              </div>

              {selectedCall.sentiment && (
                <div>
                  <Label>Sentiment Analysis</Label>
                  <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-600">Overall Sentiment</span>
                      <Badge
                        variant={
                          selectedCall.sentiment.overall === 'positive' ? 'default' :
                          selectedCall.sentiment.overall === 'negative' ? 'destructive' : 'secondary'
                        }
                      >
                        {selectedCall.sentiment.overall}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Score</span>
                        <span className="text-gray-900">
                          {(selectedCall.sentiment.score * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Joy</span>
                        <span className="text-gray-900">
                          {(selectedCall.sentiment.emotions.joy * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Satisfaction</span>
                        <span className="text-gray-900">
                          {(selectedCall.sentiment.emotions.satisfaction * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedCall.summary && (
                <div>
                  <Label>AI Summary</Label>
                  <p className="mt-2 p-4 bg-blue-50 rounded-lg text-gray-900">
                    {selectedCall.summary}
                  </p>
                </div>
              )}

              {selectedCall.transcript && (
                <div>
                  <Label>Call Transcript</Label>
                  <div className="mt-2 p-4 bg-gray-50 rounded-lg whitespace-pre-wrap text-sm text-gray-900">
                    {selectedCall.transcript}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
