import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SavedAddress {
  id: string;
  label: string; // "Maison", "Bureau", etc.
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  address1: string;
  address2?: string;
  postalCode: string;
  city: string;
  country: string;
  isDefault: boolean;
}

interface AddressState {
  addresses: SavedAddress[];

  // Actions
  addAddress: (address: Omit<SavedAddress, 'id'>) => string;
  updateAddress: (id: string, address: Partial<SavedAddress>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  // Getters
  getDefaultAddress: () => SavedAddress | null;
  getAddressById: (id: string) => SavedAddress | undefined;
  getAddressCount: () => number;
}

const generateId = () => `addr_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

export const useAddressStore = create<AddressState>()(
  persist(
    (set, get) => ({
      addresses: [],

      addAddress: (addressData) => {
        const id = generateId();
        const isFirstAddress = get().addresses.length === 0;

        set((state) => ({
          addresses: [
            ...state.addresses.map((addr) => ({
              ...addr,
              // Si la nouvelle adresse est définie par défaut, retirer le défaut des autres
              isDefault: addressData.isDefault ? false : addr.isDefault,
            })),
            {
              ...addressData,
              id,
              // La première adresse est automatiquement par défaut
              isDefault: isFirstAddress || addressData.isDefault,
            },
          ],
        }));

        return id;
      },

      updateAddress: (id, updates) => {
        set((state) => ({
          addresses: state.addresses.map((addr) => {
            if (addr.id === id) {
              return { ...addr, ...updates };
            }
            // Si on met à jour une adresse comme défaut, retirer le défaut des autres
            if (updates.isDefault && addr.id !== id) {
              return { ...addr, isDefault: false };
            }
            return addr;
          }),
        }));
      },

      removeAddress: (id) => {
        set((state) => {
          const newAddresses = state.addresses.filter((addr) => addr.id !== id);
          // Si on supprime l'adresse par défaut, mettre la première comme défaut
          const hadDefault = state.addresses.find((addr) => addr.id === id)?.isDefault;
          if (hadDefault && newAddresses.length > 0) {
            newAddresses[0].isDefault = true;
          }
          return { addresses: newAddresses };
        });
      },

      setDefaultAddress: (id) => {
        set((state) => ({
          addresses: state.addresses.map((addr) => ({
            ...addr,
            isDefault: addr.id === id,
          })),
        }));
      },

      getDefaultAddress: () => {
        return get().addresses.find((addr) => addr.isDefault) || null;
      },

      getAddressById: (id) => {
        return get().addresses.find((addr) => addr.id === id);
      },

      getAddressCount: () => {
        return get().addresses.length;
      },
    }),
    {
      name: 'address-storage',
    }
  )
);
