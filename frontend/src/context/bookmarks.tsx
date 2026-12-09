import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { TOKEN_KEY, getData, postData } from "@/lib/api";
import type { Article } from "@/types";
import { useAuth } from "@/context/auth";

interface BookmarkValue {
  ids: number[];
  items: Article[];
  isBookmarked: (id: number) => boolean;
  toggle: (id: number) => Promise<boolean>;
  refresh: () => void;
}

const STORAGE_KEY = "nv_bookmarks";

const BookmarkContext = createContext<BookmarkValue>({
  ids: [],
  items: [],
  isBookmarked: () => false,
  toggle: async () => false,
  refresh: () => {},
});

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [ids, setIds] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as number[];
    } catch {
      return [];
    }
  });
  const [items, setItems] = useState<Article[]>([]);

  const persist = useCallback((next: number[]) => {
    setIds(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const refresh = useCallback(() => {
    if (!user) {
      setItems([]);
      return;
    }
    getData<Article[]>("/account/bookmarks")
      .then((data) => {
        setItems(data);
        persist(data.map((article) => article.id));
      })
      .catch(() => setItems([]));
  }, [user, persist]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const toggle = useCallback(
    async (id: number) => {
      const currentlySaved = ids.includes(id);
      persist(currentlySaved ? ids.filter((item) => item !== id) : [...ids, id]);
      if (user && localStorage.getItem(TOKEN_KEY)) {
        try {
          const saved = await postData<boolean>(`/account/bookmarks/${id}`);
          setIds((current) => (saved ? [...new Set([...current, id])] : current.filter((i) => i !== id)));
          return saved;
        } catch {
          return !currentlySaved;
        }
      }
      return !currentlySaved;
    },
    [ids, persist, user],
  );

  return (
    <BookmarkContext.Provider
      value={{ ids, items, toggle, refresh, isBookmarked: (id) => ids.includes(id) }}
    >
      {children}
    </BookmarkContext.Provider>
  );
}

export function useBookmarks() {
  return useContext(BookmarkContext);
}
