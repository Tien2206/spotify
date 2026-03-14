import React from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Shuffle,
  Volume2,
  Volume1,
  VolumeX,
  Heart,
  ChevronDown
} from 'lucide-react';

import { Track } from '@/src/types';
import { cn } from '@/src/lib/utils';

interface PlayerProps {
  currentTrack: Track | null;
  isLiked: boolean;
  onToggleLike: () => void;
  onOpenDetail: () => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  progress: number;
  setProgress: (progress: number) => void;
  volume: number;
  setVolume: (volume: number) => void;
  realDuration?: number;
  onNext: () => void;
  onPrev: () => void;
}

export const Player = ({
  currentTrack,
  isLiked,
  onToggleLike,
  onOpenDetail,
  isPlaying,
  setIsPlaying,
  progress,
  setProgress,
  volume,
  setVolume,
  realDuration = 0,
  onNext,
  onPrev
}: PlayerProps) => {

  if (!currentTrack) return null;

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // SEEK BAR
  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setProgress(percentage);
  };

  // VOLUME BAR
  const handleVolume = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setVolume(Math.max(0, Math.min(100, percentage)));
  };

  // ICON VOLUME
  const renderVolumeIcon = () => {
    if (volume === 0) return <VolumeX size={16} />;
    if (volume < 50) return <Volume1 size={16} />;
    return <Volume2 size={16} />;
  };

  return (
    <div className="h-20 bg-black border-t border-white/5 px-4 flex items-center justify-between">

      {/* TRACK INFO */}
      <div className="flex items-center gap-4 w-[30%]">

        <div
          className="relative group cursor-pointer"
          onClick={onOpenDetail}
        >
          <img
            src={currentTrack.coverUrl}
            alt={currentTrack.title}
            className="w-14 h-14 rounded shadow-lg group-hover:opacity-80 transition-opacity"
          />

          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <ChevronDown className="text-white rotate-180" size={24} />
          </div>
        </div>

        <div
          className="flex flex-col overflow-hidden cursor-pointer"
          onClick={onOpenDetail}
        >
          <span className="text-sm font-semibold truncate hover:underline">
            {currentTrack.title}
          </span>

          <span className="text-xs text-spotify-gray truncate hover:underline">
            {currentTrack.artist}
          </span>
        </div>

        <button
          onClick={onToggleLike}
          className={cn(
            "ml-2 transition-colors",
            isLiked
              ? "text-spotify-green"
              : "text-spotify-gray hover:text-white"
          )}
        >
          <Heart size={18} className={cn(isLiked && "fill-current")} />
        </button>

      </div>

      {/* PLAYER CONTROLS */}
      <div className="flex flex-col items-center gap-2 max-w-[40%] w-full">

        <div className="flex items-center gap-6 text-spotify-gray">

         

          <SkipBack
            size={20}
            onClick={onPrev}
            className="hover:text-white cursor-pointer"
          />

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="bg-white text-black p-2 rounded-full hover:scale-105 transition-transform"
          >
            {isPlaying
              ? <Pause size={20} className="fill-current" />
              : <Play size={20} className="fill-current" />}
          </button>

          <SkipForward
            size={20}
            onClick={onNext}
            className="hover:text-white cursor-pointer"
          />

              

        </div>

        {/* PROGRESS BAR */}

        <div className="flex items-center gap-2 w-full text-[10px] text-spotify-gray">

          <span>{formatTime((progress / 100) * realDuration)}</span>

          <div
            onClick={handleSeek}
            className="relative h-1 flex-1 bg-spotify-light rounded-full group cursor-pointer"
          >

            <div
              className="absolute h-full bg-white group-hover:bg-spotify-green rounded-full"
              style={{ width: `${progress}%` }}
            />

            <div
              className="absolute h-3 w-3 bg-white rounded-full -top-1 hidden group-hover:block"
              style={{
                left: `${progress}%`,
                transform: 'translateX(-50%)'
              }}
            />

          </div>

          <span>{formatTime(realDuration)}</span>

        </div>

      </div>

      {/* VOLUME */}
      <div className="flex items-center justify-end gap-3 w-[30%] text-spotify-gray">

        <div className="flex items-center gap-2 w-28 group">

          <div className="hover:text-white cursor-pointer">
            {renderVolumeIcon()}
          </div>

          <div
            onClick={handleVolume}
            className="relative h-1 flex-1 bg-spotify-light rounded-full cursor-pointer"
          >

            <div
              className="absolute h-full bg-white group-hover:bg-spotify-green rounded-full"
              style={{ width: `${volume}%` }}
            />

          </div>

        </div>

      </div>

    </div>
  );
};