import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PromoCode {
  code: string;
  discount: number; // Percentage discount
  description: string;
  active: boolean;
}

export interface StoreSettings {
  // Store Info
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  storeCity: string;
  storePostalCode: string;

  // Shipping
  freeShippingThreshold: number;
  standardShippingCost: number;
  expressShippingCost: number;

  // Promotions
  promoCodes: PromoCode[];
  promoBannerEnabled: boolean;
  promoBannerLeftText: string;
  promoBannerRightText: string;
  promoBannerHighlightCode: string;

  // Loyalty
  loyaltyPointsPerEuro: number;
  loyaltyPointsRedemptionRate: number; // Points needed for 1€ discount

  // Notifications
  orderNotificationEmail: string;
  sendOrderConfirmation: boolean;
  sendShippingNotification: boolean;

  // Maintenance
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

interface StoreSettingsState extends StoreSettings {
  updateSettings: (settings: Partial<StoreSettings>) => void;
  resetToDefaults: () => void;
}

const defaultSettings: StoreSettings = {
  storeName: 'La Brûlerie d\'Alré',
  storeEmail: 'contact@brulerie-dalre.com',
  storePhone: '02 97 00 00 00',
  storeAddress: '12 Place de la République',
  storeCity: 'Auray',
  storePostalCode: '56400',

  freeShippingThreshold: 50,
  standardShippingCost: 0,
  expressShippingCost: 9.99,

  // Promotions
  promoCodes: [
    { code: 'WELCOME15', discount: 15, description: '-15% sur votre 1ère commande', active: true },
    { code: 'NOEL20', discount: 20, description: '-20% pour Noël', active: true },
    { code: 'CAFE10', discount: 10, description: '-10% sur les cafés', active: true },
  ],
  promoBannerEnabled: true,
  promoBannerLeftText: 'Livraison offerte dès {threshold}€ d\'achat',
  promoBannerRightText: 'Code {code} : {discount}% sur votre 1ère commande',
  promoBannerHighlightCode: 'WELCOME15',

  loyaltyPointsPerEuro: 1,
  loyaltyPointsRedemptionRate: 100, // 100 points = 1€

  orderNotificationEmail: 'commandes@brulerie-dalre.com',
  sendOrderConfirmation: true,
  sendShippingNotification: true,

  maintenanceMode: false,
  maintenanceMessage: 'Notre site est actuellement en maintenance. Nous serons bientôt de retour avec une expérience encore meilleure !',
};

export const useStoreSettings = create<StoreSettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,

      updateSettings: (settings) => {
        set((state) => ({ ...state, ...settings }));
      },

      resetToDefaults: () => {
        set(defaultSettings);
      },
    }),
    {
      name: 'store-settings',
    }
  )
);
