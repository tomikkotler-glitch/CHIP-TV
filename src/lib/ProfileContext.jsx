import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

// ×”×¤×¨×•×¤×™×œ ×”×¤×¢×™×œ × ×©×ž×¨ ×¨×§ ×œ×›× ×™×¡×” ×”× ×•×›×—×™×ª, ×›×š ×©×›×œ ×‘×™×§×•×¨ ×—×“×© ×ž×ª×—×™×œ ×ž×‘×—×™×¨×ª ×¤×¨×•×¤×™×œ.
const STORAGE_KEY = "chip-tv-active-profile";
const ProfileContext = createContext({
  profiles: [],
  activeProfile: null,
  activeProfileId: "",
  loading: true,
  setActiveProfile: () => {},
  reload: () => {},
});

export function ProfileProvider({ children }) {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!user?.id) return;
    const page = await base44.entities.Profile.filter({}, { sort: "created_date", limit: 8 });
    setProfiles(page.items);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    setActiveId(window.sessionStorage.getItem(STORAGE_KEY) || "");
  }, []);

  const setActiveProfile = useCallback((id) => {
    setActiveId(id || "");
    if (id) window.sessionStorage.setItem(STORAGE_KEY, id);
    else window.sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  // ×¤×¨×•×¤×™×œ ×©× ×ž×—×§ ×œ× × ×©××¨ ×¤×¢×™×œ.
  useEffect(() => {
    if (loading || !activeId) return;
    if (!profiles.some((profile) => profile.id === activeId)) setActiveProfile("");
  }, [loading, profiles, activeId, setActiveProfile]);

  const activeProfile = (Array.isArray(profiles) ? profiles : []).find((profile) => profile.id === activeId) || null;

  return (
    <ProfileContext.Provider
      value={{
        profiles,
        activeProfile,
        activeProfileId: activeProfile?.id || "",
        loading,
        setActiveProfile,
        reload,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  return useContext(ProfileContext);
}
