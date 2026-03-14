import React, { useState } from 'react';
import { X, Music, Loader2 } from 'lucide-react';

interface CreatePlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (title: string, description: string) => Promise<void>;
}

export const CreatePlaylistModal = ({ isOpen, onClose, onCreate }: CreatePlaylistModalProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    setSubmitting(true);
    try {
      await onCreate(title, description);
      setTitle('');
      setDescription('');
      onClose();
    } catch (error) {
      console.error("Create playlist failed:", error);
      alert("Tạo danh sách phát thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-spotify-dark w-full max-w-md rounded-xl shadow-2xl border border-white/10 overflow-hidden">
        <div className="p-6 flex items-center justify-between border-b border-white/5">
          <h2 className="text-xl font-bold">Tạo danh sách phát mới</h2>
          <button onClick={onClose} className="text-spotify-gray hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-spotify-gray uppercase tracking-wider">Tên danh sách phát</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Nhạc Chill Cuối Tuần"
                disabled={submitting}
                className="bg-spotify-light border-none rounded-md p-3 text-sm focus:ring-2 focus:ring-spotify-green outline-none disabled:opacity-50"
                required
              />
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-spotify-gray uppercase tracking-wider">Mô tả (Tùy chọn)</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Nhập mô tả cho danh sách phát này..."
                disabled={submitting}
                rows={3}
                className="bg-spotify-light border-none rounded-md p-3 text-sm focus:ring-2 focus:ring-spotify-green outline-none disabled:opacity-50 resize-none"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={!title || submitting}
            className="bg-spotify-green text-black font-bold py-3 rounded-full hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 mt-2 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Đang tạo...
              </>
            ) : 'Tạo danh sách'}
          </button>
        </form>
      </div>
    </div>
  );
};
