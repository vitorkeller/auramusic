import type {
  NewTrack,
  PlaylistDetail,
  PlaylistSummary,
  Profile,
  Track,
  UploadKind,
  UploadSignature,
  User,
} from "@/types";
import { http } from "./http";

export const endpoints = {
  tracks: ({ q = "", limit = 20, offset = 0, sort = "id" } = {}) =>
    `/api/tracks?${new URLSearchParams({ q, limit: `${limit}`, offset: `${offset}`, sort })}`,
  favorites: "/api/favorites",
  playlists: "/api/playlists",
  playlist: (id: number | string) => `/api/playlists/${id}`,
  profile: "/api/profile",
};

type Credentials = { username: string; password: string };

export const api = {
  login: (body: Credentials) =>
    http<User>("/api/auth/login", { method: "POST", body }),
  logout: () => http("/api/auth/logout", { method: "POST" }),
  me: () => http<User>("/api/auth/me"),

  addFavorite: (id: Track["id"]) =>
    http(`${endpoints.favorites}/${id}`, { method: "POST" }),
  removeFavorite: (id: Track["id"]) =>
    http(`${endpoints.favorites}/${id}`, { method: "DELETE" }),

  register: (body: Credentials) =>
    http<{ message: string; username: string }>("/api/auth/register", {
      method: "POST",
      body,
    }),

  createPlaylist: (body: { name: string; color: string; tracks: number[] }) =>
    http<{ id: PlaylistSummary["id"] }>(endpoints.playlists, {
      method: "POST",
      body,
    }),
  deletePlaylist: (id: PlaylistDetail["id"]) =>
    http(endpoints.playlist(id), { method: "DELETE" }),

  addPlaylistTrack: (id: PlaylistDetail["id"], trackId: Track["id"]) =>
    http(`${endpoints.playlist(id)}/tracks/${trackId}`, { method: "POST" }),
  removePlaylistTrack: (id: PlaylistDetail["id"], trackId: Track["id"]) =>
    http(`${endpoints.playlist(id)}/tracks/${trackId}`, { method: "DELETE" }),

  createTrack: (body: NewTrack) =>
    http<Track>("/api/tracks", { method: "POST", body }),
  deleteTrack: (id: Track["id"]) =>
    http<{ message: string; warnings: string[] }>(`/api/tracks/${id}`, {
      method: "DELETE",
    }),
  uploadSignature: (kind: UploadKind) =>
    http<UploadSignature>("/api/uploads/signature", {
      method: "POST",
      body: { kind },
    }),

  updateProfile: (body: Pick<Profile, "bio">) =>
    http(endpoints.profile, { method: "PUT", body }),
  uploadPhoto: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return http<{ photo_url: string }>("/api/profile/photo", {
      method: "POST",
      body,
    });
  },
};
