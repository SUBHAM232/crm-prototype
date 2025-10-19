import { useState, useEffect } from 'react';
import { projectId } from '../../utils/supabase/info';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Plus, FileText, Edit, Languages } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface CallScriptEditorProps {
  session: any;
  profile: any;
}

export default function CallScriptEditor({ session, profile }: CallScriptEditorProps) {
  const [scripts, setScripts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingScript, setEditingScript] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    content: '',
    language: 'en-US',
    purpose: 'information',
    emotionAware: true,
    voiceType: 'professional'
  });

  useEffect(() => {
    fetchScripts();
  }, []);

  const fetchScripts = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/call-scripts`,
        {
          headers: { Authorization: `Bearer ${session.access_token}` },
        }
      );
      const data = await response.json();
      setScripts(data.scripts || []);
    } catch (error) {
      console.error('Error fetching scripts:', error);
      toast.error('Failed to fetch call scripts');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingScript
        ? `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/call-scripts/${editingScript.id}`
        : `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/call-scripts`;

      const response = await fetch(url, {
        method: editingScript ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to save script');

      toast.success(editingScript ? 'Script updated' : 'Script created');
      setDialogOpen(false);
      setEditingScript(null);
      setFormData({
        name: '',
        content: '',
        language: 'en-US',
        purpose: 'information',
        emotionAware: true,
        voiceType: 'professional'
      });
      fetchScripts();
    } catch (error) {
      console.error('Error saving script:', error);
      toast.error('Failed to save script');
    }
  };

  const handleEdit = (script: any) => {
    setEditingScript(script);
    setFormData({
      name: script.name,
      content: script.content,
      language: script.language || 'en-US',
      purpose: script.purpose || 'information',
      emotionAware: script.emotionAware ?? true,
      voiceType: script.voiceType || 'professional'
    });
    setDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Call Script Editor</CardTitle>
            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) {
                setEditingScript(null);
                setFormData({
                  name: '',
                  content: '',
                  language: 'en-US',
                  purpose: 'information',
                  emotionAware: true,
                  voiceType: 'professional'
                });
              }
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  New Script
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingScript ? 'Edit Call Script' : 'Create Call Script'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Script Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Appointment Confirmation Script"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="language">Language</Label>
                      <Select
                        value={formData.language}
                        onValueChange={(value) => setFormData({ ...formData, language: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en-US">English (US)</SelectItem>
                          <SelectItem value="en-GB">English (UK)</SelectItem>
                          <SelectItem value="es-ES">Spanish (Spain)</SelectItem>
                          <SelectItem value="es-MX">Spanish (Mexico)</SelectItem>
                          <SelectItem value="fr-FR">French</SelectItem>
                          <SelectItem value="de-DE">German</SelectItem>
                          <SelectItem value="it-IT">Italian</SelectItem>
                          <SelectItem value="pt-BR">Portuguese (Brazil)</SelectItem>
                          <SelectItem value="ja-JP">Japanese</SelectItem>
                          <SelectItem value="ko-KR">Korean</SelectItem>
                          <SelectItem value="zh-CN">Chinese (Simplified)</SelectItem>
                          <SelectItem value="hi-IN">Hindi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="purpose">Purpose</Label>
                      <Select
                        value={formData.purpose}
                        onValueChange={(value) => setFormData({ ...formData, purpose: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="appointment">Appointment</SelectItem>
                          <SelectItem value="feedback">Feedback</SelectItem>
                          <SelectItem value="information">Information</SelectItem>
                          <SelectItem value="followup">Follow-up</SelectItem>
                          <SelectItem value="survey">Survey</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="voiceType">Voice Type</Label>
                      <Select
                        value={formData.voiceType}
                        onValueChange={(value) => setFormData({ ...formData, voiceType: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="professional">Professional</SelectItem>
                          <SelectItem value="friendly">Friendly</SelectItem>
                          <SelectItem value="casual">Casual</SelectItem>
                          <SelectItem value="formal">Formal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-2 pt-6">
                      <input
                        type="checkbox"
                        id="emotionAware"
                        checked={formData.emotionAware}
                        onChange={(e) => setFormData({ ...formData, emotionAware: e.target.checked })}
                        className="w-4 h-4"
                      />
                      <Label htmlFor="emotionAware" className="cursor-pointer">
                        Emotion-Aware
                      </Label>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="content">Script Content *</Label>
                    <textarea
                      id="content"
                      className="w-full min-h-64 px-3 py-2 border border-gray-300 rounded-md font-mono text-sm"
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      placeholder="Hello, this is [Agent Name] from [Company]. I'm calling to..."
                      required
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      Use placeholders like [Agent Name], [Company], [Client Name] for dynamic content.
                    </p>
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setDialogOpen(false);
                        setEditingScript(null);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingScript ? 'Update Script' : 'Create Script'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {scripts.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No call scripts yet. Create your first script!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {scripts.map((script) => (
                <div
                  key={script.id}
                  className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <h3 className="text-gray-900">{script.name}</h3>
                        <Badge variant="outline">{script.language}</Badge>
                        {script.emotionAware && (
                          <Badge variant="secondary">Emotion-Aware</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <span className="flex items-center gap-1">
                          <Languages className="w-4 h-4" />
                          {script.voiceType}
                        </span>
                        <span>Purpose: {script.purpose}</span>
                      </div>
                      <p className="text-sm text-gray-700 bg-white p-3 rounded border border-gray-200 font-mono">
                        {script.content?.substring(0, 150)}
                        {script.content?.length > 150 ? '...' : ''}
                      </p>
                      <p className="text-xs text-gray-400 mt-2">
                        Created by {script.createdBy} • {new Date(script.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(script)}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="text-blue-900 mb-2">AI-Powered Features</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Text-to-Speech with natural voice synthesis</li>
              <li>• Multi-language support for global reach</li>
              <li>• Emotion-aware responses based on customer sentiment</li>
              <li>• Dynamic placeholders for personalized interactions</li>
              <li>• Real-time sentiment analysis during calls</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
