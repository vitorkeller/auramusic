export type Track = {
  id: number;
  title: string;
  artist: string;
  album: string;
  duration: string;
  cover: string | null;
  file_url: string;
};

export type PlaylistSummary = {
  id: number;
  title: string;
  color: string | null;
  tracks: number;
};

export type PlaylistDetail = {
  id: number;
  title: string;
  color: string | null;
  songs: Track[];
};

export type Profile = {
  display_name: string | null;
  bio: string | null;
  photo_url: string | null;
  playlist_count: number;
  liked_count: number;
};

export type User = {
  username: string;
  role: string;
};

export type TrackPage = {
  items: Track[];
  total: number;
};

export type NewTrack = {
  title: string;
  artist: string;
  album?: string;
  duration_seconds: number;
  file_url: string;
  cover_url?: string;
};

export type UploadKind = "audio" | "cover";

export type UploadSignature = {
  upload_url: string;
  fields: Record<string, string>;
};
