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
import { Users, UserPlus, Phone, Settings as SettingsIcon, Activity, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';

interface AdminDashboardProps {
  profile: any;
  session: any;
  onLogout: () => void;
}

export default function AdminDashboard({ profile, session, onLogout }: AdminDashboardProps) {
  const [activeView, setActiveView] = useState('dashboard');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, usersRes, analyticsRes] = await Promise.all([
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/dashboard-stats`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          }
        ),
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/users`,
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
      const usersData = await usersRes.json();
      const analyticsData = await analyticsRes.json();

      setStats(statsData.stats);
      setUsers(usersData.users || []);
      setAnalytics(analyticsData.analytics);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderSettings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>System Users</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All Users ({users.length})</TabsTrigger>
              <TabsTrigger value="admin">
                Admins ({users.filter(u => u.role === 'admin').length})
              </TabsTrigger>
              <TabsTrigger value="management">
                Management ({users.filter(u => u.role === 'management').length})
              </TabsTrigger>
              <TabsTrigger value="agent">
                Agents ({users.filter(u => u.role === 'agent').length})
              </TabsTrigger>
            </TabsList>

            {['all', 'admin', 'management', 'agent'].map((tab) => (
              <TabsContent key={tab} value={tab}>
                <div className="space-y-3 mt-4">
                  {users
                    .filter((u) => tab === 'all' || u.role === tab)
                    .map((user) => (
                      <div
                        key={user.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <p className="text-gray-900">{user.name}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant={
                            user.role === 'admin' ? 'default' :
                            user.role === 'management' ? 'secondary' : 'outline'
                          }>
                            {user.role}
                          </Badge>
                          <p className="text-xs text-gray-400">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>System Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-gray-900">AI Call Integration</p>
                <p className="text-sm text-gray-500">Voice calling with sentiment analysis</p>
              </div>
              <Badge variant="default">Active</Badge>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-gray-900">Multi-Channel Support</p>
                <p className="text-sm text-gray-500">Voice, SMS, Email, WhatsApp</p>
              </div>
              <Badge variant="default">Active</Badge>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-gray-900">Real-time Analytics</p>
                <p className="text-sm text-gray-500">Live performance monitoring</p>
              </div>
              <Badge variant="default">Active</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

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
      case 'settings':
        return renderSettings();
      default:
        return (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <StatCard
                title="Total Users"
                value={stats?.totalUsers || 0}
                change="+3 this week"
                icon={Users}
                iconColor="text-blue-600"
                trend="up"
              />
              <StatCard
                title="Active Agents"
                value={stats?.activeAgents || 0}
                icon={UserPlus}
                iconColor="text-green-600"
              />
              <StatCard
                title="Total Clients"
                value={stats?.totalClients || 0}
                change="+15% this month"
                icon={Activity}
                iconColor="text-purple-600"
                trend="up"
              />
              <StatCard
                title="Active Leads"
                value={stats?.totalLeads || 0}
                change="+22% this month"
                icon={TrendingUp}
                iconColor="text-orange-600"
                trend="up"
              />
              <StatCard
                title="Total Calls"
                value={stats?.totalCalls || 0}
                icon={Phone}
                iconColor="text-indigo-600"
              />
              <StatCard
                title="Conversion Rate"
                value={`${stats?.leadConversionRate || 0}%`}
                change="+5% this month"
                icon={TrendingUp}
                iconColor="text-pink-600"
                trend="up"
              />
            </div>

            {/* System Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>System Health</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">API Status</span>
                      <Badge variant="default">Operational</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Database</span>
                      <Badge variant="default">Healthy</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">AI Services</span>
                      <Badge variant="default">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Call System</span>
                      <Badge variant="default">Ready</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm text-gray-900">New user registered</p>
                        <p className="text-xs text-gray-500">2 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm text-gray-900">Call script updated</p>
                        <p className="text-xs text-gray-500">15 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm text-gray-900">New client added</p>
                        <p className="text-xs text-gray-500">1 hour ago</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm text-gray-900">Analytics report generated</p>
                        <p className="text-xs text-gray-500">2 hours ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Access */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Access</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <button
                    onClick={() => setActiveView('settings')}
                    className="p-4 bg-blue-50 rounded-lg text-left hover:bg-blue-100 transition-colors"
                  >
                    <SettingsIcon className="w-6 h-6 text-blue-600 mb-2" />
                    <p className="text-gray-900">System Settings</p>
                  </button>
                  <button
                    onClick={() => setActiveView('analytics')}
                    className="p-4 bg-green-50 rounded-lg text-left hover:bg-green-100 transition-colors"
                  >
                    <Activity className="w-6 h-6 text-green-600 mb-2" />
                    <p className="text-gray-900">View Analytics</p>
                  </button>
                  <button
                    onClick={() => setActiveView('scripts')}
                    className="p-4 bg-purple-50 rounded-lg text-left hover:bg-purple-100 transition-colors"
                  >
                    <Phone className="w-6 h-6 text-purple-600 mb-2" />
                    <p className="text-gray-900">Call Scripts</p>
                  </button>
                  <button
                    onClick={() => setActiveView('clients')}
                    className="p-4 bg-orange-50 rounded-lg text-left hover:bg-orange-100 transition-colors"
                  >
                    <Users className="w-6 h-6 text-orange-600 mb-2" />
                    <p className="text-gray-900">Manage Clients</p>
                  </button>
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
        <Header profile={profile} title="Admin Dashboard" />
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
