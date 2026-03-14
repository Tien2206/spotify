  import React, { useState } from 'react';
  import { Play, Plus } from 'lucide-react';
  import { Playlist, Track } from '@/src/types';
  import { View } from '../App';
  import { User } from 'firebase/auth';

  interface MainContentProps {
    view: View;
    genre: string | null;
    selectedPlaylist: Playlist | null;
    user: User | null;
    playlists: Playlist[];
    userTracks: Track[];
    likedTrackIds: Set<string>;
    onTrackSelect: (track: Track) => void;
    onDeleteTrack?: (trackId: string) => void;
    onPlaylistSelect?: (playlist: Playlist) => void;
    onAddToPlaylist?: (track: Track) => void;
    onDeletePlaylist?: (playlistId: string) => void;
  }

  export const MainContent = ({
    view,
    genre,
    selectedPlaylist,
    user,
    playlists,
    userTracks,
    likedTrackIds,
    onTrackSelect,
    onPlaylistSelect,
    onAddToPlaylist,
    onDeletePlaylist
  }: MainContentProps) => {

    const [searchQuery, setSearchQuery] = useState('');

    const likedTracks = userTracks.filter(t => likedTrackIds.has(t.id));

    const filteredTracks = userTracks.filter(track => {

      const matchSearch =
        track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.album.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (track.genre || '').toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchSearch) return false;

      if (view === 'genre' && genre) {
        return track.genre === genre;
      }

      if (view === 'playlist' && selectedPlaylist) {
        return selectedPlaylist.trackIds?.includes(track.id);
      }

      return true;
    });

    if (view === 'library') {
      return (

        <div className="flex-1 bg-gradient-to-b from-spotify-light/30 to-spotify-black overflow-y-auto p-6">

          <h1 className="text-3xl font-bold mb-8">
            Thư viện của bạn
          </h1>

          {/* CARD BÀI HÁT ĐÃ THÍCH */}

          <div className="bg-gradient-to-br from-indigo-700 to-purple-900 rounded-lg p-6 mb-10 flex flex-col justify-end gap-4 shadow-xl">

            <div className="flex flex-col gap-2">
              <h2 className="text-3xl font-bold">
                Bài hát đã thích
              </h2>
              <p className="text-sm font-medium">
                {likedTracks.length} bài hát đã thích
              </p>
            </div>

          </div>

          {/* DANH SÁCH BÀI HÁT ĐÃ THÍCH */}

          {likedTracks.length > 0 && (

            <div className="mb-10">

              <h2 className="text-2xl font-bold mb-4">
                Danh sách bài đã thích
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                {likedTracks.map(track => (

                  <div
                    key={track.id}
                    className="group bg-white/5 hover:bg-white/10 rounded flex items-center gap-4 cursor-pointer relative"
                  >

                    <div
                      className="flex items-center gap-4 flex-1"
                      onClick={() => onTrackSelect(track)}
                    >

                      <img
                        src={track.coverUrl}
                        alt={track.title}
                        className="w-20 h-20 rounded-l"
                      />

                      <div className="flex flex-col overflow-hidden pr-12">

                        <span className="font-bold truncate">
                          {track.title}
                        </span>

                        <span className="text-xs text-spotify-gray truncate">
                          {track.artist}
                        </span>

                      </div>

                    </div>

                    <button
                      onClick={() => onTrackSelect(track)}
                      className="absolute right-4 bg-spotify-green p-3 rounded-full shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
                    >

                      <Play size={20} className="fill-current text-black" />

                    </button>

                  </div>

                ))}

              </div>

            </div>

          )}

          {/* PLAYLISTS */}

          {/* PLAYLISTS */}

  {playlists.length > 0 && (

    <div>

      <h2 className="text-2xl font-bold mb-4">
        Playlist của bạn
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

        {playlists.map((playlist) => (

          <div
            key={playlist.id}
            onClick={() => onPlaylistSelect?.(playlist)}
            className="bg-spotify-dark/40 hover:bg-spotify-light/20 p-4 rounded-lg transition-colors cursor-pointer group"
          >

            <div className="relative mb-4 aspect-square">

              <img
                src={playlist.coverUrl || 'https://picsum.photos/seed/playlist/300/300'}
                alt={playlist.title}
                className="w-full h-full object-cover rounded-md shadow-lg"
              />

              {/* PLAY + DELETE */}
              <div className="absolute bottom-2 right-2 flex items-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">

                {/* DELETE */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePlaylist?.(playlist.id);
                  }}
                  className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full"
                >
                  X
                </button>

                {/* PLAY */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlaylistSelect?.(playlist);
                  }}
                  className="bg-spotify-green p-3 rounded-full shadow-xl"
                >
                  <Play size={20} className="fill-current text-black" />
                </button>

              </div>

            </div>

            <h3 className="font-bold truncate mb-1">
              {playlist.title}
            </h3>

            <p className="text-xs text-spotify-gray line-clamp-2">
              {playlist.description}
            </p>

          </div>

        ))}

      </div>

    </div>

  )}

        </div>

      );
    }

    return (

      <div className="flex-1 bg-gradient-to-b from-spotify-light/30 to-spotify-black overflow-y-auto p-6">

        {/* SEARCH */}

        <div className="mb-8 max-w-md">

          <input
            type="text"
            placeholder="Tìm bài hát, nghệ sĩ, album..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-spotify-light text-white rounded-full px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-white"
          />

        </div>

        {filteredTracks.length > 0 ? (

          <section className="mb-8">

            <h2 className="text-2xl font-bold mb-4">
              {view === 'playlist' ? 'Danh sách phát của bạn' : 'Dành cho bạn'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

              {filteredTracks.map((track) => (

                <div
                  key={track.id}
                  className="group bg-white/5 hover:bg-white/10 rounded flex items-center gap-4 cursor-pointer relative"
                >

                  <div
                    className="flex items-center gap-4 flex-1"
                    onClick={() => onTrackSelect(track)}
                  >

                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      className="w-20 h-20 rounded-l"
                    />

                    <div className="flex flex-col overflow-hidden pr-12">

                      <span className="font-bold truncate">
                        {track.title}
                      </span>

                      <span className="text-xs text-spotify-gray truncate">
                        {track.artist}
                      </span>

                    </div>

                  </div>

                  <div className="absolute right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition">

    {/* ADD PLAYLIST */}
    <button
      onClick={(e) => {
        e.stopPropagation();
        onAddToPlaylist?.(track);
      }}
      className="bg-white/10 hover:bg-white/20 p-2 rounded-full"
    >
      <Plus size={18} />
    </button>

    {/* PLAY */}
    <button
      onClick={() => onTrackSelect(track)}
      className="bg-spotify-green p-3 rounded-full shadow-xl"
    >
      <Play size={20} className="fill-current text-black" />
    </button>

  </div>

                </div>

              ))}

            </div>

          </section>

        ) : (

          <section className="mb-8 flex flex-col items-center justify-center py-12 bg-white/5 rounded-xl border border-white/5">

            <h2 className="text-xl font-bold mb-2">
              Không tìm thấy bài hát
            </h2>

            <p className="text-spotify-gray text-center max-w-xs">
              Không có kết quả phù hợp với từ khóa tìm kiếm.
            </p>

          </section>

        )}

      </div>

    );
  };