import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface DisabledProductsState {
  disabledProductIds: number[];
  isDisabled: (productId: number) => boolean;
  toggleProduct: (productId: number) => void;
  enableProduct: (productId: number) => void;
  disableProduct: (productId: number) => void;
}

export const useDisabledProductsStore = create<DisabledProductsState>()(
  persist(
    (set, get) => ({
      disabledProductIds: [],

      isDisabled: (productId: number) => {
        return get().disabledProductIds.includes(productId);
      },

      toggleProduct: (productId: number) => {
        set((state) => {
          if (state.disabledProductIds.includes(productId)) {
            return {
              disabledProductIds: state.disabledProductIds.filter((id) => id !== productId),
            };
          } else {
            return {
              disabledProductIds: [...state.disabledProductIds, productId],
            };
          }
        });
      },

      enableProduct: (productId: number) => {
        set((state) => ({
          disabledProductIds: state.disabledProductIds.filter((id) => id !== productId),
        }));
      },

      disableProduct: (productId: number) => {
        set((state) => {
          if (state.disabledProductIds.includes(productId)) {
            return state;
          }
          return {
            disabledProductIds: [...state.disabledProductIds, productId],
          };
        });
      },
    }),
    {
      name: 'disabled-products-storage',
    }
  )
);
