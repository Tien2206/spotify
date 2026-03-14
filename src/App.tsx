import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { MainContent } from './components/MainContent';
import { Player } from './components/Player';
import { UploadModal } from './components/UploadModal';
import { SongDetailModal } from './components/SongDetailModal';
import { AuthModal } from './components/AuthModal';
import { UserMenu } from './components/UserMenu';
import { CreatePlaylistModal } from './components/CreatePlaylistModal';
import { Playlist, Track } from './types';
import { auth, db } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, onSnapshot, orderBy, addDoc, serverTimestamp, getDocFromServer, doc, deleteDoc, where, updateDoc, arrayUnion } from 'firebase/firestore';
import { AddToPlaylistModal } from './components/AddToPlaylistModal';

export type View = 'home' | 'search' | 'library' | 'liked' |  'genre' | 'playlist';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function App() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [likedTrackIds, setLikedTrackIds] = useState<Set<string>>(new Set());
  const [userTracks, setUserTracks] = useState<Track[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isCreatePlaylistModalOpen, setIsCreatePlaylistModalOpen] = useState(false);
  const [isAddToPlaylistModalOpen, setIsAddToPlaylistModalOpen] = useState(false);
  const [trackToAddToPlaylist, setTrackToAddToPlaylist] = useState<Track | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(50);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Handle audio playback
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack?.audioUrl) {
      if (audio) audio.pause();
      return;
    }

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          if (err.name !== 'AbortError') {
            console.error("Playback error:", err.message);
          }
        });
      }
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrack]);

  // Load new track when it changes
  useEffect(() => {
    if (audioRef.current && currentTrack?.audioUrl) {
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      }
    }
  }, [currentTrack]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const dur = audioRef.current.duration;
      if (dur) {
        setDuration(dur);
        setProgress((current / dur) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    setIsPlaying(false);
    setProgress(0);
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  // Test connection and handle auth
  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    };
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Listen to user tracks from Firestore
  useEffect(() => {
    if (!isAuthReady) return;

    const q = query(collection(db, 'tracks'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tracks = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Track[];
      setUserTracks(tracks);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tracks');
    });

    return () => unsubscribe();
  }, [isAuthReady]);

  // Listen to playlists from Firestore
  useEffect(() => {
    if (!isAuthReady || !user) {
      setPlaylists([]);
      return;
    }

    const q = query(
      collection(db, 'playlists'), 
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedPlaylists = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
        tracks: [] // Tracks will be loaded when playlist is selected
      })) as Playlist[];
      setPlaylists(fetchedPlaylists);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'playlists');
    });

    return () => unsubscribe();
  }, [isAuthReady, user]);

  const handleTrackSelect = (track: Track) => {
    setCurrentTrack(track);
    setIsPlaying(true);
  };
  const playNext = () => {
  if (!currentTrack || userTracks.length === 0) return;

  const index = userTracks.findIndex(t => t.id === currentTrack.id);
  const nextIndex = (index + 1) % userTracks.length;

  setCurrentTrack(userTracks[nextIndex]);
  setIsPlaying(true);
};

const playPrev = () => {
  if (!currentTrack || userTracks.length === 0) return;

  const index = userTracks.findIndex(t => t.id === currentTrack.id);
  const prevIndex = (index - 1 + userTracks.length) % userTracks.length;

  setCurrentTrack(userTracks[prevIndex]);
  setIsPlaying(true);
};
  const handleDeletePlaylist = async (playlistId: string) => {

  await deleteDoc(doc(db, "playlists", playlistId));

  setPlaylists(prev =>
    prev.filter(p => p.id !== playlistId)
  );

};
  const handleUpload = async (track: Track) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    try {
      const docRef = await addDoc(collection(db, 'tracks'), {
        ...track,
        userId: user.uid,
        createdAt: serverTimestamp()
      });
      const newTrackWithId = { ...track, id: docRef.id };
      setCurrentTrack(newTrackWithId);
      setIsPlaying(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'tracks');
    }
  };

  const handleCreatePlaylist = async (title: string, description: string) => {
    if (!user) return;

    try {
      await addDoc(collection(db, 'playlists'), {
        title,
        description,
        userId: user.uid,
        trackIds: [],
        coverUrl: `https://picsum.photos/seed/${title}/300/300`,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'playlists');
    }
  };

  const handleAddToPlaylistClick = (track: Track) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setTrackToAddToPlaylist(track);
    setIsAddToPlaylistModalOpen(true);
  };

  const handleConfirmAddToPlaylist = async (playlistId: string, trackId: string) => {
    try {
      const playlistRef = doc(db, 'playlists', playlistId);
      await updateDoc(playlistRef, {
        trackIds: arrayUnion(trackId)
      });
      setIsAddToPlaylistModalOpen(false);
      setTrackToAddToPlaylist(null);
      // Optional: Show success toast
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `playlists/${playlistId}`);
    }
  };

  const handleDeleteTrack = async (trackId: string) => {
  if (!user) {
    setIsAuthModalOpen(true);
    return;
  }

  const confirmDelete = window.confirm("Bạn có chắc muốn xóa bài hát này?");
  if (!confirmDelete) return;

  try {
    // Xóa trong Firestore
    await deleteDoc(doc(db, "tracks", trackId));

    // Cập nhật UI ngay lập tức
    setUserTracks(prev => prev.filter(track => track.id !== trackId));

    // Nếu đang phát bài này thì dừng
    if (currentTrack?.id === trackId) {
      setCurrentTrack(null);
      setIsPlaying(false);
      setProgress(0);
    }

    console.log("Đã xóa bài hát:", trackId);

  } catch (error) {
    console.error("Delete error:", error);
    handleFirestoreError(error, OperationType.DELETE, `tracks/${trackId}`);
  }
};

  const toggleLike = (trackId: string) => {
    setLikedTrackIds(prev => {
      const next = new Set(prev);
      if (next.has(trackId)) {
        next.delete(trackId);
      } else {
        next.add(trackId);
      }
      return next;
    });
  };

  const handleSeek = (percentage: number) => {
    if (audioRef.current) {
      const duration = audioRef.current.duration;
      if (duration) {
        audioRef.current.currentTime = (percentage / 100) * duration;
        setProgress(percentage);
      }
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-black">
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          currentView={currentView} 
          playlists={playlists}
          onViewChange={(view) => {
            setCurrentView(view);
            if (view !== 'genre') setSelectedGenre(null);
            if (view !== 'playlist') setSelectedPlaylist(null);
          }} 
          onGenreSelect={(genre) => {
            setSelectedGenre(genre);
            setSelectedPlaylist(null);
            setCurrentView('genre');
          }}
          onPlaylistSelect={(playlist) => {
            setSelectedPlaylist(playlist);
            setSelectedGenre(null);
            setCurrentView('playlist');
          }}
          onUploadClick={() => user ? setIsUploadModalOpen(true) : setIsAuthModalOpen(true)}
          onCreatePlaylist={() => user ? setIsCreatePlaylistModalOpen(true) : setIsAuthModalOpen(true)}
        />
        <MainContent 
          view={currentView}
          genre={selectedGenre}
          selectedPlaylist={selectedPlaylist}
          user={user}
          playlists={playlists} 
          userTracks={userTracks}
          likedTrackIds={likedTrackIds}
          onTrackSelect={handleTrackSelect}
          onDeleteTrack={handleDeleteTrack}
          onAddToPlaylist={handleAddToPlaylistClick}
          onDeletePlaylist={handleDeletePlaylist}
          onPlaylistSelect={(playlist) => {
            setSelectedPlaylist(playlist);
            setSelectedGenre(null);
            setCurrentView('playlist');
          }}
/>
      </div>
      <Player 
        currentTrack={currentTrack} 
        isLiked={currentTrack ? likedTrackIds.has(currentTrack.id) : false}
        onToggleLike={() => currentTrack && toggleLike(currentTrack.id)}
        onOpenDetail={() => setIsDetailModalOpen(true)}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        progress={progress}
        setProgress={handleSeek}
        volume={volume}
        setVolume={setVolume}
        realDuration={duration}
        onNext={playNext}
        onPrev={playPrev}
      />

      <audio 
        ref={audioRef}
        src={currentTrack?.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
        onLoadedMetadata={handleLoadedMetadata}
        crossOrigin="anonymous"
      />

      <UploadModal 
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleUpload}
      />

      <CreatePlaylistModal 
        isOpen={isCreatePlaylistModalOpen}
        onClose={() => setIsCreatePlaylistModalOpen(false)}
        onCreate={handleCreatePlaylist}
      />

      <AddToPlaylistModal 
        isOpen={isAddToPlaylistModalOpen}
        onClose={() => setIsAddToPlaylistModalOpen(false)}
        track={trackToAddToPlaylist}
        playlists={playlists}
        onAdd={handleConfirmAddToPlaylist}
      />

      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <SongDetailModal 
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        track={currentTrack}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        isLiked={currentTrack ? likedTrackIds.has(currentTrack.id) : false}
        onToggleLike={() => currentTrack && toggleLike(currentTrack.id)}
        progress={progress}
        setProgress={handleSeek}
        volume={volume}
        setVolume={setVolume}
        realDuration={duration}
        onNext={playNext}
        onPrev={playPrev}
      />
      
      <div className="fixed top-4 right-4 z-50">
        {user ? (
          <UserMenu user={user} />
        ) : isAuthReady ? (
          <button 
            onClick={() => setIsAuthModalOpen(true)}
            className="bg-spotify-green text-black font-bold py-2 px-6 rounded-full hover:scale-105 transition-transform shadow-lg"
          >
            Đăng nhập
          </button>
        ) : null}
      </div>
    </div>
  );
}







