import { useEffect } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type SelectionState = {
  favorites: string[];
  notes: Record<string, string>;
  toggleFavorite: (id: string) => void;
  setNote: (id: string, note: string) => void;
};

export const useSelection = create<SelectionState>()(
  persist(
    (set, get) => ({
      favorites: [],
      notes: {},
      toggleFavorite: (id) => {
        const has = get().favorites.includes(id);
        set({
          favorites: has
            ? get().favorites.filter((item) => item !== id)
            : [...get().favorites, id],
        });
      },
      setNote: (id, note) => set({ notes: { ...get().notes, [id]: note } }),
    }),
    { name: "doltre-villa-aurea", skipHydration: true },
  ),
);

export function useHydrateSelection() {
  useEffect(() => {
    void useSelection.persist.rehydrate();
  }, []);
}
