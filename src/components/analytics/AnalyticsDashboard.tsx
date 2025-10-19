import { useState, useEffect } from 'react';
import { projectId } from '../../utils/supabase/info';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { TrendingUp, Users, Phone, MessageSquare } from 'lucide-react';

interface AnalyticsDashboardProps {
  session: any;
  profile: any;
}

export default function AnalyticsDashboard({ session, profile }: AnalyticsDashboardProps) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/analytics`,
        {
          headers: { Authorization: `Bearer ${session.access_token}` },
        }
      );
      const data = await response.json();
      setAnalytics(data.analytics);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No analytics data available</p>
      </div>
    );
  }

  const leadConversionData = [
    { name: 'New', value: analytics.leadConversion.new, fill: '#3b82f6' },
    { name: 'Contacted', value: analytics.leadConversion.contacted, fill: '#eab308' },
    { name: 'Qualified', value: analytics.leadConversion.qualified, fill: '#a855f7' },
    { name: 'Converted', value: analytics.leadConversion.converted, fill: '#10b981' },
    { name: 'Lost', value: analytics.leadConversion.lost, fill: '#ef4444' },
  ];

  const sentimentData = [
    { name: 'Positive', value: analytics.sentimentDistribution.positive, fill: '#10b981' },
    { name: 'Neutral', value: analytics.sentimentDistribution.neutral, fill: '#6b7280' },
    { name: 'Negative', value: analytics.sentimentDistribution.negative, fill: '#ef4444' },
  ];

  const channelData = [
    { name: 'Voice', value: analytics.channelBreakdown.voice, fill: '#3b82f6' },
    { name: 'SMS', value: analytics.channelBreakdown.sms, fill: '#10b981' },
    { name: 'WhatsApp', value: analytics.channelBreakdown.whatsapp, fill: '#22c55e' },
    { name: 'Email', value: analytics.channelBreakdown.email, fill: '#a855f7' },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Analytics Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="calls">Call Analytics</TabsTrigger>
              <TabsTrigger value="leads">Lead Performance</TabsTrigger>
              <TabsTrigger value="channels">Multi-Channel</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600">Total Calls</p>
                      <p className="text-blue-900 mt-1">{analytics.callStats.total}</p>
                    </div>
                    <Phone className="w-8 h-8 text-blue-600" />
                  </div>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600">Completed Calls</p>
                      <p className="text-green-900 mt-1">{analytics.callStats.completed}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-purple-600">Avg Duration</p>
                      <p className="text-purple-900 mt-1">{analytics.callStats.averageDuration}s</p>
                    </div>
                    <Phone className="w-8 h-8 text-purple-600" />
                  </div>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-orange-600">Total Leads</p>
                      <p className="text-orange-900 mt-1">
                        {Object.values(analytics.leadConversion).reduce((a: any, b: any) => a + b, 0)}
                      </p>
                    </div>
                    <Users className="w-8 h-8 text-orange-600" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Sentiment Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={sentimentData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={(entry) => `${entry.name}: ${entry.value}`}
                          outerRadius={100}
                          dataKey="value"
                        >
                          {sentimentData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Channel Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={channelData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={(entry) => `${entry.name}: ${entry.value}`}
                          outerRadius={100}
                          dataKey="value"
                        >
                          {channelData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="calls" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Call Status Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart
                        data={[
                          { name: 'Completed', value: analytics.callStats.completed },
                          { name: 'Failed', value: analytics.callStats.failed },
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Sentiment Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={sentimentData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#10b981" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Call Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Total Calls Made</span>
                      <span className="text-gray-900">{analytics.callStats.total}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Success Rate</span>
                      <span className="text-green-600">
                        {analytics.callStats.total > 0
                          ? `${((analytics.callStats.completed / analytics.callStats.total) * 100).toFixed(1)}%`
                          : '0%'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Average Call Duration</span>
                      <span className="text-gray-900">{analytics.callStats.averageDuration}s</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Positive Sentiment Rate</span>
                      <span className="text-green-600">
                        {sentimentData.reduce((acc, s) => acc + s.value, 0) > 0
                          ? `${((analytics.sentimentDistribution.positive / sentimentData.reduce((acc, s) => acc + s.value, 0)) * 100).toFixed(1)}%`
                          : '0%'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="leads" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Lead Conversion Funnel</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={leadConversionData} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {leadConversionData.map((stage) => (
                  <div
                    key={stage.name}
                    className="p-4 rounded-lg"
                    style={{ backgroundColor: `${stage.fill}20` }}
                  >
                    <p className="text-sm" style={{ color: stage.fill }}>
                      {stage.name}
                    </p>
                    <p className="text-gray-900 mt-1">{stage.value}</p>
                  </div>
                ))}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Conversion Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Total Leads</span>
                      <span className="text-gray-900">
                        {Object.values(analytics.leadConversion).reduce((a: any, b: any) => a + b, 0)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Conversion Rate</span>
                      <span className="text-green-600">
                        {Object.values(analytics.leadConversion).reduce((a: any, b: any) => a + b, 0) > 0
                          ? `${((analytics.leadConversion.converted / Object.values(analytics.leadConversion).reduce((a: any, b: any) => a + b, 0)) * 100).toFixed(1)}%`
                          : '0%'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Qualified Leads</span>
                      <span className="text-purple-600">{analytics.leadConversion.qualified}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="channels" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Multi-Channel Engagement</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={channelData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {channelData.map((channel) => (
                  <div
                    key={channel.name}
                    className="p-4 rounded-lg"
                    style={{ backgroundColor: `${channel.fill}20` }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm" style={{ color: channel.fill }}>
                          {channel.name}
                        </p>
                        <p className="text-gray-900 mt-1">{channel.value}</p>
                      </div>
                      <MessageSquare className="w-6 h-6" style={{ color: channel.fill }} />
                    </div>
                  </div>
                ))}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Channel Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {channelData.map((channel) => (
                      <div key={channel.name} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <span className="text-gray-600">{channel.name}</span>
                        <div className="flex items-center gap-4">
                          <span className="text-gray-900">{channel.value} interactions</span>
                          <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${(channel.value / Math.max(...channelData.map(c => c.value), 1)) * 100}%`,
                                backgroundColor: channel.fill
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
