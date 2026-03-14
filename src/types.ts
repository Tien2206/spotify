export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  duration: string;
  audioUrl?: string;
  lyrics?: string;
  genre?: string;
  userId?: string;
   searchKeywords?: string[];
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  coverUrl: string;
  userId: string;
  trackIds: string[];
  tracks: Track[];
}

const DEFAULT_LYRICS = `[00:00.00] Lời bài hát đang được cập nhật...
[00:10.00] Giai điệu bắt đầu vang lên
[00:20.00] Từng nhịp trống dồn dập
[00:30.00] Câu hát đầu tiên cất lời
[00:40.00] Cảm xúc dâng trào trong tim
[00:50.00] Điệp khúc bùng nổ mạnh mẽ
[01:00.00] Âm nhạc kết nối tâm hồn
[01:10.00] Chúng ta cùng hòa nhịp ca
[01:20.00] Kết thúc một bản tình ca...`;

export const MOCK_TRACKS: Track[] = [];

export const MOCK_PLAYLISTS: Playlist[] = [];
