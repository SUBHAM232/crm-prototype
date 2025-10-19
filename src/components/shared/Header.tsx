import { Bell, Search } from 'lucide-react';
import { Input } from '../ui/input';
import { Avatar, AvatarFallback } from '../ui/avatar';

interface HeaderProps {
  profile: any;
  title: string;
}

export default function Header({ profile, title }: HeaderProps) {
  const initials = profile?.name
    ?.split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase() || 'U';

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-gray-900">{title}</h1>
          <p className="text-gray-500 mt-1">Welcome back, {profile?.name}</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-2 w-80">
            <Search className="w-4 h-4 text-gray-400" />
            <Input
              type="search"
              placeholder="Search clients, leads..."
              className="border-0 bg-transparent p-0 focus-visible:ring-0"
            />
          </div>

          <button className="relative p-2 hover:bg-gray-50 rounded-lg">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-blue-600 text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block">
              <p className="text-sm text-gray-900">{profile?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{profile?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
