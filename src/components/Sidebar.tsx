import React from 'react';
import { Home, Search, Library, Plus, Globe, Upload, Music } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { View } from '../App';
import { Playlist } from '../types';

interface SidebarProps {
  currentView: View;
  playlists: Playlist[];
  onViewChange: (view: View) => void;
  onGenreSelect: (genre: string) => void;
  onPlaylistSelect: (playlist: Playlist) => void;
  onUploadClick: () => void;
  onCreatePlaylist: () => void;
}

const SidebarItem = ({ 
  icon: Icon, 
  label, 
  active = false, 
  onClick 
}: { 
  icon: any, 
  label: string, 
  active?: boolean,
  onClick: () => void
}) => (
  <div 
    onClick={onClick}
    className={cn(
      "flex items-center gap-4 px-4 py-2 cursor-pointer transition-colors duration-200 font-semibold",
      active ? "text-white" : "text-spotify-gray hover:text-white"
    )}
  >
    <Icon size={24} />
    <span>{label}</span>
  </div>
);

const GENRES = ['Nhạc trẻ','Remix', 'EDM'];

export const Sidebar = ({ currentView, playlists, onViewChange, onGenreSelect, onPlaylistSelect, onUploadClick, onCreatePlaylist }: SidebarProps) => {
  return (
    <div className="w-64 bg-black h-full flex flex-col gap-2 p-2">
      <div className="bg-spotify-dark rounded-lg p-2 flex flex-col gap-2">
        <SidebarItem 
          icon={Home} 
          label="Trang chủ" 
          active={currentView === 'home'} 
          onClick={() => onViewChange('home')}
        />
        <SidebarItem 
          icon={Library} 
          label="Thư viện" 
          active={currentView === 'library'} 
          onClick={() => onViewChange('library')}
        />
      </div>

      <div className="bg-spotify-dark rounded-lg flex-1 flex flex-col overflow-hidden">
        <div className="p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between text-spotify-gray">
            <div className="flex items-center gap-2 hover:text-white cursor-pointer transition-colors">
              <span className="font-bold text-sm uppercase tracking-wider">Thể loại</span>
            </div>
          </div>

          <div className="flex flex-col gap-1 overflow-y-auto max-h-32">
            {GENRES.map(genre => (
              <div 
                key={genre}
                onClick={() => onGenreSelect(genre)}
                className={cn(
                  "px-4 py-2 rounded-md cursor-pointer transition-colors text-sm",
                  currentView === 'genre' ? "bg-white/10 text-white" : "text-spotify-gray hover:text-white hover:bg-white/5"
                )}
              >
                {genre}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-spotify-gray border-t border-white/5 pt-4">
            <div className="flex items-center gap-2 hover:text-white cursor-pointer transition-colors">
              <span className="font-bold text-sm uppercase tracking-wider">Danh sách phát</span>
            </div>
          </div>

          <div className="flex flex-col gap-1 overflow-y-auto max-h-48">
            {playlists.map(playlist => (
              <div 
                key={playlist.id}
                onClick={() => onPlaylistSelect(playlist)}
                className={cn(
                  "px-4 py-2 rounded-md cursor-pointer transition-colors text-sm flex items-center gap-3",
                  currentView === 'playlist' ? "bg-white/10 text-white" : "text-spotify-gray hover:text-white hover:bg-white/5"
                )}
              >
                <Music size={14} />
                <span className="truncate">{playlist.title}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="px-2 flex flex-col gap-2 overflow-y-auto flex-1 border-t border-white/5 pt-4">
          <div 
            onClick={onUploadClick}
            className="bg-spotify-light/20 p-4 rounded-lg flex flex-col gap-3 cursor-pointer hover:bg-spotify-light/30 transition-colors group"
          >
            <div className="flex items-center gap-2">
              <Upload size={18} className="text-spotify-green" />
              <p className="font-bold text-sm">Thêm nhạc</p>
            </div>
            <p className="text-xs text-spotify-gray">Dán link nhạc MP3 từ internet</p>
            <button className="bg-white text-black text-xs font-bold py-2 px-4 rounded-full w-fit group-hover:scale-105 transition-transform">
              Thêm ngay
            </button>
          </div>

          <div className="bg-spotify-light/20 p-4 rounded-lg flex flex-col gap-3 mt-2">
            <p className="font-bold text-sm">Tạo danh sách phát đầu tiên</p>
            <p className="text-xs text-spotify-gray">Rất dễ dàng, chúng tôi sẽ giúp bạn</p>
            <button 
              onClick={onCreatePlaylist}
              className="bg-white text-black text-xs font-bold py-2 px-4 rounded-full w-fit hover:scale-105 transition-transform"
            >
              Tạo danh sách phát
            </button>
          </div>
        </div>

        <div className="p-4 mt-auto">
          <button className="flex items-center gap-2 border border-spotify-gray rounded-full px-4 py-1.5 w-fit hover:border-white hover:scale-105 transition-all text-white font-bold">
            <Globe size={18} />
            <span className="text-sm">Tiếng Việt</span>
          </button>
        </div>
      </div>
    </div>
  );
};



