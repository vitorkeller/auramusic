"use client";

import { api, endpoints } from "@/services/api";
import type { Profile } from "@/types";
import { useApi } from "./useApi";

export function useProfile() {
  const { data, isLoading, setData } = useApi<Profile>(endpoints.profile);

  const save = async (bio: string) => {
    await api.updateProfile({ bio });
    setData((profile) => ({ ...profile, bio }));
  };

  const changePhoto = async (file: File) => {
    const { photo_url } = await api.uploadPhoto(file);
    setData((profile) => ({ ...profile, photo_url }));
  };

  return { profile: data, isLoading, save, changePhoto };
}
