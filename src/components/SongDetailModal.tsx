import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Share2, MoreHorizontal, Heart, Shuffle, SkipBack, Play, Pause, SkipForward, Repeat, Volume2 } from 'lucide-react';
import { Track } from '@/src/types';

interface SongDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  track: Track | null;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  isLiked: boolean;
  onToggleLike: () => void;
  progress: number;
  setProgress: (progress: number) => void;
  volume: number;
  setVolume: (volume: number) => void;
  realDuration?: number;
  onNext: () => void;
  onPrev: () => void;
}

export const SongDetailModal = ({ 
  isOpen, 
  onClose, 
  track, 
  isPlaying, 
  setIsPlaying,
  isLiked, 
  onToggleLike,
  progress,
  setProgress,
  volume,
  setVolume,
  realDuration = 0,
  onNext,
  onPrev
}: SongDetailModalProps) => {
  if (!track) return null;

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed inset-0 bg-gradient-to-b from-zinc-800 to-black z-[100] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-6 flex items-center justify-between">
            <button onClick={onClose} className="text-white hover:bg-white/10 p-2 rounded-full transition-colors">
              <ChevronDown size={32} />
            </button>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold uppercase tracking-widest text-spotify-gray">Đang phát từ danh sách</span>
              <span className="text-sm font-bold">{track.album}</span>
            </div>
            <button className="text-white hover:bg-white/10 p-2 rounded-full transition-colors">
              <MoreHorizontal size={24} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-12 px-8 md:px-20 overflow-y-auto pb-32">
            {/* Spinning Disc Section */}
            <div className="flex flex-col items-center gap-8 w-full md:w-1/2">
              <div className="relative group">
                {/* Vinyl Record Background */}
                <motion.div
                  animate={{ rotate: isPlaying ? 360 : 0 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  className="w-64 h-64 md:w-80 md:h-80 bg-zinc-900 rounded-full border-[10px] border-zinc-800 shadow-2xl flex items-center justify-center relative overflow-hidden"
                >
                  {/* Grooves */}
                  <div className="absolute inset-0 border-[1px] border-white/5 rounded-full scale-[0.9]" />
                  <div className="absolute inset-0 border-[1px] border-white/5 rounded-full scale-[0.8]" />
                  <div className="absolute inset-0 border-[1px] border-white/5 rounded-full scale-[0.7]" />
                  <div className="absolute inset-0 border-[1px] border-white/5 rounded-full scale-[0.6]" />
                  
                  {/* Album Cover Center */}
                  <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-zinc-900 z-10">
                    <img 
                      src={track.coverUrl} 
                      alt={track.title} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  {/* Center Hole */}
                  <div className="absolute w-4 h-4 bg-zinc-800 rounded-full z-20 border border-white/10" />
                </motion.div>
              </div>

              <div className="flex flex-col items-center text-center gap-2">
                <h1 className="text-3xl md:text-4xl font-bold">{track.title}</h1>
                <p className="text-xl text-spotify-gray font-medium">{track.artist}</p>
              </div>

              <div className="flex items-center gap-8">
                <button 
                  onClick={onToggleLike}
                  className={isLiked ? "text-spotify-green" : "text-white"}
                >
                  <Heart size={28} className={isLiked ? "fill-current" : ""} />
                </button>
                <button className="text-white opacity-60 hover:opacity-100">
                  <Share2 size={24} />
                </button>
              </div>
            </div>

            {/* Lyrics Section */}
            <div className="w-full md:w-1/2 h-[400px] md:h-full flex flex-col">
              <h2 className="text-2xl font-bold mb-6 sticky top-0 bg-transparent">Lời bài hát</h2>
              <div className="flex-1 overflow-y-auto pr-4 space-y-6 scrollbar-hide">
                {track.lyrics?.split('\n').map((line, index) => {
                  const content = line.replace(/\[\d{2}:\d{2}\.\d{2}\]\s*/, '');
                  return (
                    <motion.p
                      key={index}
                      initial={{ opacity: 0.3 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ margin: "-40% 0px -40% 0px" }}
                      className="text-2xl md:text-3xl font-bold leading-relaxed transition-opacity duration-300 cursor-pointer hover:text-white"
                    >
                      {content}
                    </motion.p>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Synchronized Controls at Bottom */}
          <div className="p-8 bg-black/40 backdrop-blur-md border-t border-white/5">
            <div className="max-w-3xl mx-auto flex flex-col gap-4">
              {/* Progress Bar */}
              <div className="flex items-center gap-4">

  {/* TIME START */}
  <span className="text-[10px] text-spotify-gray w-10 text-right">
    {formatTime((progress / 100) * realDuration)}
  </span>

  {/* PROGRESS BAR */}
  <div className="flex-1 h-1 bg-white/20 rounded-full relative cursor-pointer overflow-hidden group">

    <div
      className="absolute top-0 left-0 h-full bg-white group-hover:bg-spotify-green"
      style={{ width: `${progress}%` }}
    />

    <input
      type="range"
      min="0"
      max="100"
      step="0.1"
      value={progress}
      onChange={(e) => setProgress(parseFloat(e.target.value))}
      className="absolute inset-0 opacity-0 cursor-pointer"
    />

  </div>

  {/* TIME END */}
  <span className="text-[10px] text-spotify-gray w-10">
    {formatTime(realDuration)}
  </span>

  {/* VOLUME */}
  <div className="flex items-center gap-2 ml-6 w-32 group">

    <Volume2 size={18} className="text-spotify-gray group-hover:text-white" />

    <div className="flex-1 h-1 bg-white/20 rounded-full relative overflow-hidden cursor-pointer">

      <div
        className="absolute top-0 left-0 h-full bg-white group-hover:bg-spotify-green"
        style={{ width: `${volume}%` }}
      />

      <input
        type="range"
        min="0"
        max="100"
        value={volume}
        onChange={(e) => setVolume(parseInt(e.target.value))}
        className="absolute inset-0 opacity-0 cursor-pointer"
      />

    </div>

  </div>

</div>

              {/* Playback Controls */}
              <div className="flex items-center justify-center gap-10">

  <SkipBack
    size={28}
    onClick={onPrev}
    className="cursor-pointer hover:text-spotify-green"
  />

  <button
    onClick={() => setIsPlaying(!isPlaying)}
    className="bg-white text-black p-4 rounded-full hover:scale-105 transition-transform"
  >
    {isPlaying
      ? <Pause size={32} className="fill-current" />
      : <Play size={32} className="fill-current" />}
  </button>

  <SkipForward
    size={28}
    onClick={onNext}
    className="cursor-pointer hover:text-spotify-green"
  />

</div>

              {/* Volume Control */}
              
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

