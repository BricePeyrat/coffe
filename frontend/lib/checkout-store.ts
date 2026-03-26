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

export type ShippingMethod = 'standard' | 'express';

interface CheckoutState {
  shippingAddress: ShippingAddress | null;
  billingAddress: BillingAddress | null;
  shippingMethod: ShippingMethod;

  // Actions
  setShippingAddress: (address: ShippingAddress) => void;
  setBillingAddress: (address: BillingAddress) => void;
  setShippingMethod: (method: ShippingMethod) => void;
  clearCheckout: () => void;

  // Getters
  getShippingCost: () => number;
  isShippingComplete: () => boolean;
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set, get) => ({
      shippingAddress: null,
      billingAddress: null,
      shippingMethod: 'standard',

      setShippingAddress: (address) => {
        set({ shippingAddress: address });
      },

      setBillingAddress: (address) => {
        set({ billingAddress: address });
      },

      setShippingMethod: (method) => {
        set({ shippingMethod: method });
      },

      clearCheckout: () => {
        set({
          shippingAddress: null,
          billingAddress: null,
          shippingMethod: 'standard',
        });
      },

      getShippingCost: () => {
        const method = get().shippingMethod;
        return method === 'express' ? 9.99 : 0; // Free standard shipping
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
