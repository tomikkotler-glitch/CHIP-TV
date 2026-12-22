import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useProfile } from "@/lib/ProfileContext";

// בכל כניסה חדשה לאתר חייבים לבחור פרופיל לפני שממשיכים לצפייה.
export default function ProfileGate({ pathname }) {
  const navigate = useNavigate();
  const { loading, activeProfileId } = useProfile();

  useEffect(() => {
    if (loading || activeProfileId) return;
    if (pathname === "/profiles") return;
    navigate({ to: "/profiles", replace: true });
  }, [loading, activeProfileId, pathname, navigate]);

  return null;
}