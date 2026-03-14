import React from 'react';
import { X, Music, Plus } from 'lucide-react';
import { Playlist, Track } from '@/src/types';

interface AddToPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  track: Track | null;
  playlists: Playlist[];
  onAdd: (playlistId: string, trackId: string) => Promise<void>;
}

export const AddToPlaylistModal = ({ isOpen, onClose, track, playlists, onAdd }: AddToPlaylistModalProps) => {
  if (!isOpen || !track) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-spotify-dark w-full max-w-md rounded-xl shadow-2xl border border-white/10 overflow-hidden">
        <div className="p-6 flex items-center justify-between border-b border-white/5">
          <h2 className="text-xl font-bold">Thêm vào danh sách phát</h2>
          <button onClick={onClose} className="text-spotify-gray hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-4 flex items-center gap-4 bg-white/5 mx-6 mt-6 rounded-lg">
          <img src={track.coverUrl} alt={track.title} className="w-12 h-12 rounded shadow-lg" referrerPolicy="no-referrer" />
          <div className="flex flex-col overflow-hidden">
            <span className="font-bold truncate">{track.title}</span>
            <span className="text-xs text-spotify-gray truncate">{track.artist}</span>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-2 max-h-[400px] overflow-y-auto">
          {playlists.length === 0 ? (
            <div className="text-center py-8 text-spotify-gray">
              <p className="text-sm mb-4">Bạn chưa có danh sách phát nào.</p>
            </div>
          ) : (
            playlists.map((playlist) => (
              <button
                key={playlist.id}
                onClick={() => onAdd(playlist.id, track.id)}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/10 transition-colors text-left group"
              >
                <div className="w-10 h-10 bg-spotify-light rounded flex items-center justify-center overflow-hidden">
                  {playlist.coverUrl ? (
                    <img src={playlist.coverUrl} alt={playlist.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <Music size={20} className="text-spotify-gray" />
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-bold text-sm truncate group-hover:text-spotify-green transition-colors">{playlist.title}</p>
                  <p className="text-xs text-spotify-gray">{playlist.trackIds?.length || 0} bài hát</p>
                </div>
                <Plus size={18} className="text-spotify-gray group-hover:text-white" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
