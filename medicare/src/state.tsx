import { useState, useEffect, type ReactNode } from "react";
import { api, type User, type Favorite } from "./api";
import { AppContext } from "./context";
export type ApplicationState = ReturnType<typeof useApplication>;
function useApplication() {
  const [user, setUser] = useState<User | null>(null),
    [loading, setLoading] = useState(true),
    [favorites, setFavorites] = useState<Favorite[]>([]),
    [authOpen, setAuthOpen] = useState(false),
    [notice, setNotice] = useState(""),
    [compare, setCompare] = useState<string[]>([]),
    [compareOpen, setCompareOpen] = useState(false);
  useEffect(() => {
    let active = true;
    api<{ user: User | null }>("/auth/me")
      .then(async (r) => {
        if (!active) return;
        setUser(r.user);
        if (r.user) {
          const f = await api<{ favorites: Favorite[] }>("/favorites");
          if (active) setFavorites(f.favorites);
        }
      })
      .catch((e) => {
        if (active) setNotice(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 6500);
    return () => clearTimeout(t);
  }, [notice]);
  async function authenticated(u: User) {
    setUser(u);
    setAuthOpen(false);
    try {
      setFavorites(
        (await api<{ favorites: Favorite[] }>("/favorites")).favorites,
      );
    } catch (e) {
      setNotice((e as Error).message);
    }
    setNotice(
      `Welcome, ${u.name.split(" ")[0]}. You can now save your journey.`,
    );
  }
  async function logout() {
    await api("/auth/logout", "POST", {});
    setUser(null);
    setFavorites([]);
    setNotice("You are signed out.");
  }
  function requireUser() {
    if (user) return true;
    setAuthOpen(true);
    return false;
  }
  async function favorite(kind: Favorite["kind"], id: string) {
    if (!requireUser()) return;
    const exists = favorites.some((f) => f.kind === kind && f.id === id);
    try {
      await api("/favorites", exists ? "DELETE" : "PUT", { kind, id });
      const fresh = await api<{ favorites: Favorite[] }>("/favorites");
      setFavorites(fresh.favorites);
      setNotice(
        exists ? "Removed from your shortlist." : "Saved to your shortlist.",
      );
    } catch (e) {
      setNotice((e as Error).message);
    }
  }
  function toggleCompare(id: string) {
    setCompare((items) => {
      if (items.includes(id)) return items.filter((x) => x !== id);
      if (items.length >= 3) {
        setNotice("Compare up to three hospitals. Remove one to add another.");
        return items;
      }
      return [...items, id];
    });
  }
  return {
    user,
    setUser,
    loading,
    favorites,
    setFavorites,
    authOpen,
    setAuthOpen,
    authenticated,
    logout,
    requireUser,
    favorite,
    notice,
    setNotice,
    compare,
    toggleCompare,
    compareOpen,
    setCompareOpen,
  };
}
export function Provider({ children }: { children: ReactNode }) {
  const app = useApplication();
  return <AppContext.Provider value={app}>{children}</AppContext.Provider>;
}
