import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Settings, Shield, Music } from 'lucide-react';
import { auth } from '../firebase';
import { signOut, User as FirebaseUser } from 'firebase/auth';

interface UserMenuProps {
  user: FirebaseUser;
}

export function UserMenu({ user }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-black/40 hover:bg-white/10 p-1 pr-3 rounded-full transition-colors border border-white/5"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-spotify-green to-emerald-600 flex items-center justify-center overflow-hidden shadow-inner">
          {user.photoURL ? (
            <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <User size={18} className="text-black" />
          )}
        </div>
        <span className="text-sm font-bold text-white hidden sm:block">
          {user.displayName || user.email?.split('@')[0]}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-[#282828] rounded-lg shadow-2xl border border-white/10 overflow-hidden z-[110] animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-4 border-bottom border-white/5 bg-white/5">
            <p className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Tài khoản</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-spotify-green/20 flex items-center justify-center">
                <User size={20} className="text-spotify-green" />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-white truncate">{user.displayName || 'Người dùng'}</p>
                <p className="text-xs text-white/40 truncate">{user.email}</p>
              </div>
            </div>
          </div>
          
          <div className="p-1">
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors">
              <Settings size={16} />
              Cài đặt
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors">
              <Shield size={16} />
              Hồ sơ
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors">
              <Music size={16} />
              Nhạc của tôi
            </button>
          </div>

          <div className="p-1 border-t border-white/5">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-md transition-colors"
            >
              <LogOut size={16} />
              Đăng xuất
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
