import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ShippingAddress {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  address1: string;
  address2?: string;
  postalCode: string;
  city: string;
  country: string;
}

export interface BillingAddress extends ShippingAddress {
  sameAsShipping: boolean;
}

interface CheckoutState {
  shippingAddress: ShippingAddress | null;
  billingAddress: BillingAddress | null;

  // Actions
  setShippingAddress: (address: ShippingAddress) => void;
  setBillingAddress: (address: BillingAddress) => void;
  clearCheckout: () => void;

  // Getters
  getShippingCost: (subtotal: number) => number;
  isShippingComplete: () => boolean;
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set, get) => ({
      shippingAddress: null,
      billingAddress: null,

      setShippingAddress: (address) => {
        set({ shippingAddress: address });
      },

      setBillingAddress: (address) => {
        set({ billingAddress: address });
      },

      clearCheckout: () => {
        set({
          shippingAddress: null,
          billingAddress: null,
        });
      },

      getShippingCost: (subtotal: number) => {
        return subtotal >= 50 ? 0 : 2.90;
      },

      isShippingComplete: () => {
        const { shippingAddress } = get();
        if (!shippingAddress) return false;

        return !!(
          shippingAddress.firstname &&
          shippingAddress.lastname &&
          shippingAddress.email &&
          shippingAddress.phone &&
          shippingAddress.address1 &&
          shippingAddress.postalCode &&
          shippingAddress.city &&
          shippingAddress.country
        );
      },
    }),
    {
      name: 'checkout-storage',
    }
  )
);
