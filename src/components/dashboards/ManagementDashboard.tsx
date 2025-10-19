import { useState, useEffect } from 'react';
import { projectId } from '../../utils/supabase/info';
import Sidebar from '../shared/Sidebar';
import Header from '../shared/Header';
import StatCard from '../shared/StatCard';
import ClientManager from '../clients/ClientManager';
import LeadManager from '../leads/LeadManager';
import AICallCenter from '../calls/AICallCenter';
import CallScriptEditor from '../calls/CallScriptEditor';
import MultiChannelHub from '../communications/MultiChannelHub';
import AnalyticsDashboard from '../analytics/AnalyticsDashboard';
import { Users, TrendingUp, Phone, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface ManagementDashboardProps {
  profile: any;
  session: any;
  onLogout: () => void;
}

export default function ManagementDashboard({ profile, session, onLogout }: ManagementDashboardProps) {
  const [activeView, setActiveView] = useState('dashboard');
  const [stats, setStats] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, analyticsRes] = await Promise.all([
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/dashboard-stats`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          }
        ),
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/analytics`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          }
        ),
      ]);

      const statsData = await statsRes.json();
      const analyticsData = await analyticsRes.json();

      setStats(statsData.stats);
      setAnalytics(analyticsData.analytics);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    switch (activeView) {
      case 'clients':
        return <ClientManager session={session} profile={profile} />;
      case 'leads':
        return <LeadManager session={session} profile={profile} />;
      case 'calls':
        return <AICallCenter session={session} profile={profile} />;
      case 'scripts':
        return <CallScriptEditor session={session} profile={profile} />;
      case 'multichannel':
        return <MultiChannelHub session={session} profile={profile} />;
      case 'analytics':
        return <AnalyticsDashboard session={session} profile={profile} />;
      default:
        return (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total Clients"
                value={stats?.totalClients || 0}
                change="+12% from last month"
                icon={Users}
                iconColor="text-blue-600"
                trend="up"
              />
              <StatCard
                title="Active Leads"
                value={stats?.totalLeads || 0}
                change="+8% from last month"
                icon={Target}
                iconColor="text-green-600"
                trend="up"
              />
              <StatCard
                title="Conversion Rate"
                value={`${stats?.leadConversionRate || 0}%`}
                change="+5.2% from last month"
                icon={TrendingUp}
                iconColor="text-purple-600"
                trend="up"
              />
              <StatCard
                title="Avg. Sentiment"
                value={stats?.averageSentiment || 0}
                change="Positive trend"
                icon={Phone}
                iconColor="text-orange-600"
                trend="up"
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Lead Pipeline */}
              <Card>
                <CardHeader>
                  <CardTitle>Lead Pipeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={[
                        { name: 'New', value: analytics?.leadConversion?.new || 0 },
                        { name: 'Contacted', value: analytics?.leadConversion?.contacted || 0 },
                        { name: 'Qualified', value: analytics?.leadConversion?.qualified || 0 },
                        { name: 'Converted', value: analytics?.leadConversion?.converted || 0 },
                        { name: 'Lost', value: analytics?.leadConversion?.lost || 0 },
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

              {/* Sentiment Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Sentiment Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Positive', value: analytics?.sentimentDistribution?.positive || 0 },
                          { name: 'Neutral', value: analytics?.sentimentDistribution?.neutral || 0 },
                          { name: 'Negative', value: analytics?.sentimentDistribution?.negative || 0 },
                        ]}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => entry.name}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        <Cell fill="#10b981" />
                        <Cell fill="#6b7280" />
                        <Cell fill="#ef4444" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Team Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-gray-900">Today's Interactions</p>
                      <p className="text-sm text-gray-500">Across all channels</p>
                    </div>
                    <p className="text-blue-600">{stats?.todayInteractions || 0}</p>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-gray-900">Total Calls Made</p>
                      <p className="text-sm text-gray-500">All time</p>
                    </div>
                    <p className="text-green-600">{stats?.totalCalls || 0}</p>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-gray-900">Multi-Channel Engagement</p>
                      <p className="text-sm text-gray-500">Voice, SMS, Email, WhatsApp</p>
                    </div>
                    <p className="text-purple-600">{stats?.totalInteractions || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        role={profile.role}
        activeView={activeView}
        onViewChange={setActiveView}
        onLogout={onLogout}
      />
      <div className="flex-1 flex flex-col lg:ml-64">
        <Header profile={profile} title="Management Dashboard" />
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            renderContent()
          )}
        </main>
      </div>
    </div>
  );
}
