import React, { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { apiFetch } from '../../services/api';

interface Notification {
  _id: string;
  title?: string;
  message: string;
  sender_name?: string;
  createdAt: string;
}

export function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await apiFetch<{ notifications: Notification[] }>('/notifications');
        setNotifications(result.notifications || []);
      } catch { /* Keep rendering the bell if notifications are unavailable. */ }
    };
    void load();
    const interval = window.setInterval(() => { void load(); }, 30000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button onClick={() => setIsOpen(open => !open)} className="p-2 hover:bg-slate-100 rounded-lg relative transition-colors focus:outline-none focus:ring-2 focus:ring-slate-200" title="Notifications" aria-label="Notifications">
        <Bell className="size-5 text-slate-600" />
        {notifications.length > 0 && <span className="absolute top-1 right-1 flex items-center justify-center min-w-4 h-4 px-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white shadow-sm">{notifications.length > 9 ? '9+' : notifications.length}</span>}
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden" style={{ width: 340 }}>
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
            <span className="text-xs text-slate-400">{notifications.length} total</span>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length ? notifications.map(n => (
              <div key={n._id} className="px-4 py-3.5 border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <p className="text-sm font-semibold text-slate-800">{n.title || 'Notification'}</p>
                <p className="text-xs text-slate-500 mb-1">{n.sender_name || 'System'} · {new Date(n.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</p>
                <p className="text-xs text-slate-600">{n.message}</p>
              </div>
            )) : <div className="px-4 py-10 text-center"><Bell className="size-8 text-slate-200 mx-auto mb-2" /><p className="text-sm text-slate-500">No notifications yet.</p></div>}
          </div>
        </div>
      )}
    </div>
  );
}
