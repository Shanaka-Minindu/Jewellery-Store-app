import { create } from 'zustand';
import { StoreSectionKey } from '@/lib/storeSections';
import { categoryService } from '@/services/categoryService';
import { CategoryResDto } from '@/types/category';

interface NavState {
  isNavOpen: boolean;
  expandedSections: StoreSectionKey[];
  categories: CategoryResDto[];
  categoriesStatus: 'loading' | 'ready' | 'error';
  openNav: (expandedSections?: StoreSectionKey[]) => void;
  closeNav: () => void;
  toggleSection: (section: StoreSectionKey) => void;
  loadCategories: () => Promise<void>;
}

export const useNavStore = create<NavState>((set, get) => ({
  isNavOpen: false,
  expandedSections: [],
  categories: [],
  categoriesStatus: 'loading',

  openNav: (expandedSections = []) => {
    set({ isNavOpen: true, expandedSections });
    void get().loadCategories();
  },
  closeNav: () => set({ isNavOpen: false }),
  toggleSection: (section) =>
    set((state) => ({
      expandedSections: state.expandedSections.includes(section)
        ? state.expandedSections.filter((key) => key !== section)
        : [...state.expandedSections, section],
    })),

  // Categories already on screen stay there while a fresh copy loads
  loadCategories: async () => {
    if (get().categoriesStatus === 'error') set({ categoriesStatus: 'loading' });
    try {
      set({ categories: await categoryService.fetchCategories(), categoriesStatus: 'ready' });
    } catch (error) {
      console.error('Failed to load categories', error);
      if (get().categoriesStatus !== 'ready') set({ categoriesStatus: 'error' });
    }
  },
}));
