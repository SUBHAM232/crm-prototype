import { useState, useEffect } from 'react';
import { projectId, publicAnonKey } from '../../utils/supabase/info';
import Sidebar from '../shared/Sidebar';
import Header from '../shared/Header';
import StatCard from '../shared/StatCard';
import ClientManager from '../clients/ClientManager';
import LeadManager from '../leads/LeadManager';
import AICallCenter from '../calls/AICallCenter';
import MultiChannelHub from '../communications/MultiChannelHub';
import { Phone, Users, CheckCircle, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface AgentDashboardProps {
  profile: any;
  session: any;
  onLogout: () => void;
}

export default function AgentDashboard({ profile, session, onLogout }: AgentDashboardProps) {
  const [activeView, setActiveView] = useState('dashboard');
  const [stats, setStats] = useState<any>(null);
  const [recentCalls, setRecentCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, callsRes] = await Promise.all([
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/dashboard-stats`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          }
        ),
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-eddfa427/calls`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          }
        ),
      ]);

      const statsData = await statsRes.json();
      const callsData = await callsRes.json();

      setStats(statsData.stats);
      setRecentCalls(
        (callsData.calls || [])
          .filter((c: any) => c.initiatedBy === profile.email)
          .sort((a: any, b: any) => 
            new Date(b.initiatedAt).getTime() - new Date(a.initiatedAt).getTime()
          )
          .slice(0, 5)
      );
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
      case 'multichannel':
        return <MultiChannelHub session={session} profile={profile} />;
      default:
        return (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="My Leads"
                value={stats?.myLeads || 0}
                icon={Users}
                iconColor="text-blue-600"
              />
              <StatCard
                title="Total Calls"
                value={stats?.myCalls || 0}
                icon={Phone}
                iconColor="text-green-600"
              />
              <StatCard
                title="Today's Calls"
                value={stats?.todayCalls || 0}
                icon={CheckCircle}
                iconColor="text-purple-600"
              />
              <StatCard
                title="Performance"
                value="Good"
                icon={TrendingUp}
                iconColor="text-orange-600"
                trend="up"
              />
            </div>

            {/* Recent Calls */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Calls</CardTitle>
              </CardHeader>
              <CardContent>
                {recentCalls.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No calls yet</p>
                ) : (
                  <div className="space-y-4">
                    {recentCalls.map((call) => (
                      <div
                        key={call.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="text-gray-900">
                            {call.phoneNumber}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            {call.purpose} • {new Date(call.initiatedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          {call.sentiment && (
                            <span
                              className={`px-3 py-1 rounded-full text-xs ${
                                call.sentiment.overall === 'positive'
                                  ? 'bg-green-100 text-green-700'
                                  : call.sentiment.overall === 'negative'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {call.sentiment.overall}
                            </span>
                          )}
                          <span
                            className={`px-3 py-1 rounded-full text-xs ${
                              call.status === 'completed'
                                ? 'bg-green-100 text-green-700'
                                : call.status === 'failed'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            {call.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button
                    onClick={() => setActiveView('calls')}
                    className="p-4 bg-blue-50 rounded-lg text-left hover:bg-blue-100 transition-colors"
                  >
                    <Phone className="w-6 h-6 text-blue-600 mb-2" />
                    <p className="text-gray-900">Make a Call</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Start AI-powered calling
                    </p>
                  </button>
                  <button
                    onClick={() => setActiveView('leads')}
                    className="p-4 bg-green-50 rounded-lg text-left hover:bg-green-100 transition-colors"
                  >
                    <Users className="w-6 h-6 text-green-600 mb-2" />
                    <p className="text-gray-900">View My Leads</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Manage assigned leads
                    </p>
                  </button>
                  <button
                    onClick={() => setActiveView('multichannel')}
                    className="p-4 bg-purple-50 rounded-lg text-left hover:bg-purple-100 transition-colors"
                  >
                    <CheckCircle className="w-6 h-6 text-purple-600 mb-2" />
                    <p className="text-gray-900">Communications</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Multi-channel engagement
                    </p>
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
        <Header profile={profile} title="Agent Dashboard" />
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
