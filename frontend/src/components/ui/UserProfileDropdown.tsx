import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Settings, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface UserProfileDropdownProps {
  user: {
    name: string;
    role: string;
    profilePhoto?: string;
  };
  onLogout: () => void;
}

export function UserProfileDropdown({ user, onLogout }: UserProfileDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getProfilePhotoUrl = (path?: string) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    // Append backend URL if path is relative
    return `http://localhost:5000${path}`;
  };

  const photoUrl = getProfilePhotoUrl(user.profilePhoto);

  const getRoleGradient = (role: string) => {
    switch (role.toLowerCase()) {
      case 'teacher': return 'from-emerald-500 to-teal-600';
      case 'student': return 'from-blue-500 to-indigo-600';
      case 'mentor': return 'from-indigo-600 to-violet-600';
      case 'parent': return 'from-amber-500 to-orange-600';
      default: return 'from-slate-500 to-slate-600';
    }
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 transition-colors border border-transparent focus:outline-none focus:ring-2 focus:ring-white/20"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className={`size-8 rounded-lg bg-gradient-to-br ${getRoleGradient(user.role)} flex items-center justify-center text-xs font-bold text-white flex-shrink-0 overflow-hidden`}>
            {photoUrl ? (
              <img src={photoUrl} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span>{user.name.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="flex flex-col text-left min-w-0">
            <p className="text-xs font-semibold text-slate-200 truncate">{user.name}</p>
            <p className="text-[10px] text-slate-500 capitalize">{user.role}</p>
          </div>
        </div>
        <ChevronDown className={`size-4 text-slate-500 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 bottom-full mb-2 w-full min-w-[200px] bg-white rounded-lg shadow-lg border border-slate-100 py-1 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <button
            onClick={() => {
              setIsOpen(false);
              navigate('/profile');
            }}
            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <User className="size-4" />
            View Profile
          </button>
          
          <div className="h-px bg-slate-100 my-1 mx-2"></div>
          
          <button
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="size-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
