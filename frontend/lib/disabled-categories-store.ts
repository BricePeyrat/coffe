import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types de produits correspondant aux catégories
export type ProductType = 'coffee' | 'tea' | 'equipment' | 'accessory' | 'gift-set';

export interface CategoryInfo {
  type: ProductType;
  label: string;
  icon: string;
  color: string;
}

export const CATEGORIES: CategoryInfo[] = [
  { type: 'coffee', label: 'Cafés', icon: 'fa-mug-hot', color: 'text-caramel' },
  { type: 'tea', label: 'Thés', icon: 'fa-leaf', color: 'text-tea' },
  { type: 'equipment', label: 'Machines', icon: 'fa-blender', color: 'text-copper' },
  { type: 'accessory', label: 'Accessoires', icon: 'fa-mortar-pestle', color: 'text-copper' },
  { type: 'gift-set', label: 'Coffrets', icon: 'fa-gift', color: 'text-burgundy' },
];

interface DisabledCategoriesState {
  disabledTypes: ProductType[];
  isTypeDisabled: (type: ProductType) => boolean;
  isProductTypeDisabled: (productType: string | undefined) => boolean;
  toggleType: (type: ProductType) => void;
  enableType: (type: ProductType) => void;
  disableType: (type: ProductType) => void;
}

export const useDisabledCategoriesStore = create<DisabledCategoriesState>()(
  persist(
    (set, get) => ({
      disabledTypes: [],

      isTypeDisabled: (type: ProductType) => {
        return get().disabledTypes.includes(type);
      },

      isProductTypeDisabled: (productType: string | undefined) => {
        if (!productType) return false;
        return get().disabledTypes.includes(productType as ProductType);
      },

      toggleType: (type: ProductType) => {
        set((state) => {
          if (state.disabledTypes.includes(type)) {
            return {
              disabledTypes: state.disabledTypes.filter((t) => t !== type),
            };
          } else {
            return {
              disabledTypes: [...state.disabledTypes, type],
            };
          }
        });
      },

      enableType: (type: ProductType) => {
        set((state) => ({
          disabledTypes: state.disabledTypes.filter((t) => t !== type),
        }));
      },

      disableType: (type: ProductType) => {
        set((state) => {
          if (state.disabledTypes.includes(type)) {
            return state;
          }
          return {
            disabledTypes: [...state.disabledTypes, type],
          };
        });
      },
    }),
    {
      name: 'disabled-categories-storage',
    }
  )
);
