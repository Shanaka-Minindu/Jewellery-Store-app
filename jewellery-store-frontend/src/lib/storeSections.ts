import { CategoryResDto, ForUnder } from '@/types/category';

export type StoreSectionKey = 'men' | 'women';

export interface StoreSection {
  key: StoreSectionKey;
  label: string;
  href: string;
  forUnder: ForUnder;
}

export const STORE_SECTIONS: StoreSection[] = [
  { key: 'men', label: 'Men', href: '/store/men', forUnder: 'MALE' },
  { key: 'women', label: 'Women', href: '/store/women', forUnder: 'FEMALE' },
];

/** Store links use both /store/men and /store/MEN, so compare without case. */
export function getActiveSection(pathname: string): StoreSectionKey | null {
  const [, root, segment] = pathname.toLowerCase().split('/');
  if (root !== 'store') return null;
  return STORE_SECTIONS.find((section) => section.key === segment)?.key ?? null;
}

/** Empty categories are left out so shoppers don't land on a page with nothing to buy. */
export function getSectionCategories(categories: CategoryResDto[], section: StoreSection) {
  return categories.filter(
    (category) =>
      (category.forUnder === section.forUnder || category.forUnder === 'UNISEX') &&
      category.productCount > 0
  );
}
