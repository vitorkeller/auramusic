"use client";

import { Edit2, Save } from "lucide-react";
import { useState } from "react";
import { ProfilePhoto } from "@/components/profile/ProfilePhoto";
import { ProfileStat } from "@/components/profile/ProfileStat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useProfile } from "@/hooks/useProfile";

export default function ProfilePage() {
  const { profile, isLoading, save, changePhoto } = useProfile();
  // O rascunho só existe durante a edição
  const [draft, setDraft] = useState<{ bio: string } | null>(null);

  const [isSaving, setIsSaving] = useState(false);

  if (isLoading || !profile) return null;

  const name = profile.display_name || "Usuário";
  const bio = profile.bio || "Apaixonado por música e tecnologia.";

  const toggleEditing = async () => {
    if (!draft) return setDraft({ bio });
    setIsSaving(true);
    try {
      await save(draft.bio);
    } catch (error) {
      console.error("Erro ao salvar perfil", error);
    }
    setDraft(null);
    setIsSaving(false);
  };

  return (
    <div className="p-4 md:p-8 md:pb-32 flex flex-col items-center justify-center md:min-h-dvh">
      <div className="w-full max-w-2xl bg-white/5 border border-white/10 rounded-[40px] px-5 pt-20 pb-8 md:p-12 backdrop-blur-xl flex flex-col items-center gap-8 relative shadow-2xl">
        <Button
          variant="secondary"
          size="sm"
          loading={isSaving}
          onClick={toggleEditing}
          className="absolute top-4 right-4 md:top-8 md:right-8 border border-white/10 z-10"
        >
          {isSaving ? null : draft ? (
            <Save size={18} className="text-blue-400" />
          ) : (
            <Edit2 size={18} className="text-gray-400" />
          )}
          <span className="text-sm font-semibold">
            {draft ? "Salvar" : "Editar"}
          </span>
        </Button>

        <ProfilePhoto
          src={profile.photo_url || "/img/icon_black.png"}
          alt={name}
          editable={draft !== null}
          onUpload={changePhoto}
        />

        <div className="text-center w-full flex flex-col items-center">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 max-w-full break-words">
            {name}
          </h1>

          <p className="text-blue-400 font-semibold mb-6 uppercase tracking-widest text-sm">
            Usuário Ativo
          </p>

          {draft ? (
            <Textarea
              aria-label="Biografia"
              value={draft.bio}
              maxLength={300}
              rows={4}
              onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
              className="text-gray-300 leading-relaxed max-w-lg bg-black/40 px-6 resize-none shadow-inner"
            />
          ) : (
            <p className="text-gray-300 leading-relaxed text-lg italic max-w-md min-h-[100px]">
              {bio}
            </p>
          )}
        </div>

        <div className="flex gap-10 md:gap-16 w-full justify-center pt-10 border-t border-white/10 mt-2">
          <ProfileStat label="Playlists" value={profile.playlist_count} />
          <ProfileStat label="Curtidas" value={profile.liked_count} />
        </div>
      </div>
    </div>
  );
}
