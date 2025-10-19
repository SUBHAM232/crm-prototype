import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  Phone, 
  MessageSquare, 
  BarChart3, 
  Settings, 
  FileText,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  role: string;
  activeView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ role, activeView, onViewChange, onLogout }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = {
    admin: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'clients', label: 'Clients', icon: Users },
      { id: 'leads', label: 'Leads', icon: UserPlus },
      { id: 'calls', label: 'AI Call Center', icon: Phone },
      { id: 'scripts', label: 'Call Scripts', icon: FileText },
      { id: 'multichannel', label: 'Multi-Channel', icon: MessageSquare },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
    management: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'clients', label: 'Clients', icon: Users },
      { id: 'leads', label: 'Leads', icon: UserPlus },
      { id: 'calls', label: 'AI Call Center', icon: Phone },
      { id: 'scripts', label: 'Call Scripts', icon: FileText },
      { id: 'multichannel', label: 'Multi-Channel', icon: MessageSquare },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    ],
    agent: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'clients', label: 'Clients', icon: Users },
      { id: 'leads', label: 'My Leads', icon: UserPlus },
      { id: 'calls', label: 'Make Calls', icon: Phone },
      { id: 'multichannel', label: 'Communications', icon: MessageSquare },
    ],
  };

  const items = menuItems[role as keyof typeof menuItems] || menuItems.agent;

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-gray-900">AI CRM</h2>
        <p className="text-sm text-gray-500 mt-1 capitalize">{role} Portal</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onViewChange(item.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile sidebar */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="w-64 bg-white h-full flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:flex w-64 bg-white border-r border-gray-200 flex-col fixed left-0 top-0 h-full">
        <SidebarContent />
      </div>
    </>
  );
}
