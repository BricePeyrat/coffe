'use client';

import Link from 'next/link';
import { useAuthStore } from '@/lib/auth-store';

interface UserMenuProps {
  activePage?: 'account' | 'orders' | 'addresses' | 'favorites';
}

export default function UserMenu({ activePage }: UserMenuProps) {
  const { user, logout } = useAuthStore();

  return (
    <div className="relative group">
      <button className="w-10 h-10 rounded-full bg-gradient-to-br from-caramel to-copper flex items-center justify-center text-white font-semibold text-sm">
        {user?.firstname?.[0]}{user?.lastname?.[0]}
      </button>
      <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-strong opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden z-50">
        <div className="p-4 bg-crema border-b border-border">
          <p className="font-semibold text-espresso">{user?.firstname} {user?.lastname}</p>
          <p className="text-sm text-muted">{user?.email}</p>
        </div>
        <div className="py-2">
          <Link
            href="/account"
            className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
              activePage === 'account'
                ? 'text-caramel bg-caramel/5 font-medium'
                : 'text-espresso hover:bg-crema'
            }`}
          >
            <i className="fas fa-user w-5"></i>
            Mon compte
          </Link>
          <Link
            href="/orders"
            className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
              activePage === 'orders'
                ? 'text-caramel bg-caramel/5 font-medium'
                : 'text-espresso hover:bg-crema'
            }`}
          >
            <i className="fas fa-box w-5"></i>
            Mes commandes
          </Link>
          <Link
            href="/addresses"
            className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
              activePage === 'addresses'
                ? 'text-caramel bg-caramel/5 font-medium'
                : 'text-espresso hover:bg-crema'
            }`}
          >
            <i className="fas fa-map-marker-alt w-5"></i>
            Mes adresses
          </Link>
          <Link
            href="/favorites"
            className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
              activePage === 'favorites'
                ? 'text-caramel bg-caramel/5 font-medium'
                : 'text-espresso hover:bg-crema'
            }`}
          >
            <i className="fas fa-heart w-5"></i>
            Mes favoris
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-2.5 text-error hover:bg-red-50 transition-colors w-full"
          >
            <i className="fas fa-sign-out-alt w-5"></i>
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  );
}
