import React, { useState, useRef } from 'react';
import { X, Upload as UploadIcon, Music, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Track } from '@/src/types';
import { storage } from '../firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (track: Track) => void;
}

export const UploadModal = ({ isOpen, onClose, onUpload }: UploadModalProps) => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [genre, setGenre] = useState('Nhạc trẻ');
  const [lyrics, setLyrics] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const GENRES = ['Nhạc trẻ', 'Remix', 'EDM'];

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioUrl || !title || !artist) return;

    setSubmitting(true);
    try {
      const newTrack: Track = {
        id: `user-${Date.now()}`,
        title,
        artist,
        genre,
        album: 'Liên kết trực tiếp',
        coverUrl: coverUrl || `https://picsum.photos/seed/${title}/300/300`,
        duration: '0:00',
        audioUrl,
        lyrics,
      };

      onUpload(newTrack);
      onClose();
      // Reset form
      setTitle('');
      setArtist('');
      setLyrics('');
      setAudioUrl('');
      setCoverUrl('');
    } catch (error) {
      console.error("Submit failed:", error);
      alert("Thêm bài hát thất bại. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-spotify-dark w-full max-w-md rounded-xl shadow-2xl border border-white/10 overflow-hidden">
        <div className="p-6 flex items-center justify-between border-b border-white/5">
          <h2 className="text-xl font-bold">Thêm nhạc từ liên kết</h2>
          <button onClick={onClose} className="text-spotify-gray hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-spotify-gray uppercase tracking-wider">Tên bài hát</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: 1000 Ánh Mắt"
                disabled={submitting}
                className="bg-spotify-light border-none rounded-md p-3 text-sm focus:ring-2 focus:ring-spotify-green outline-none disabled:opacity-50"
                required
              />
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-spotify-gray uppercase tracking-wider">Nghệ sĩ</label>
              <input 
                type="text" 
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="Ví dụ: Song Luân"
                disabled={submitting}
                className="bg-spotify-light border-none rounded-md p-3 text-sm focus:ring-2 focus:ring-spotify-green outline-none disabled:opacity-50"
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-spotify-gray uppercase tracking-wider">Thể loại</label>
              <select 
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                disabled={submitting}
                className="bg-spotify-light border-none rounded-md p-3 text-sm focus:ring-2 focus:ring-spotify-green outline-none disabled:opacity-50 appearance-none cursor-pointer"
              >
                {GENRES.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-spotify-gray uppercase tracking-wider">Link nhạc trực tiếp (MP3 URL)</label>
              <div className="relative">
                <Music className="absolute left-3 top-1/2 -translate-y-1/2 text-spotify-gray" size={18} />
                <input 
                  type="url" 
                  value={audioUrl}
                  onChange={(e) => setAudioUrl(e.target.value)}
                  placeholder="https://example.com/song.mp3"
                  disabled={submitting}
                  className="bg-spotify-light border-none rounded-md p-3 pl-10 text-sm w-full focus:ring-2 focus:ring-spotify-green outline-none disabled:opacity-50"
                  required
                />
              </div>
              <p className="text-[10px] text-spotify-gray mt-1">Lưu ý: Link phải là link trực tiếp đến tệp âm thanh.</p>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-spotify-gray uppercase tracking-wider">Link ảnh bìa (Tùy chọn)</label>
              <div className="relative">
                <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-spotify-gray" size={18} />
                <input 
                  type="url" 
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="https://example.com/cover.jpg"
                  disabled={submitting}
                  className="bg-spotify-light border-none rounded-md p-3 pl-10 text-sm w-full focus:ring-2 focus:ring-spotify-green outline-none disabled:opacity-50"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-spotify-gray uppercase tracking-wider">Lời bài hát (Tùy chọn)</label>
              <textarea 
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                placeholder="Nhập lời bài hát..."
                disabled={submitting}
                rows={3}
                className="bg-spotify-light border-none rounded-md p-3 text-sm focus:ring-2 focus:ring-spotify-green outline-none disabled:opacity-50 resize-none"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={!audioUrl || !title || !artist || submitting}
            className="bg-spotify-green text-black font-bold py-3 rounded-full hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 mt-2 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Đang xử lý...
              </>
            ) : 'Thêm vào thư viện'}
          </button>
        </form>
      </div>
    </div>
  );
};
