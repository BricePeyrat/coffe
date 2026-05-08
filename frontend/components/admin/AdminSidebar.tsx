'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';

export default function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const navItems = [
    { icon: 'fa-chart-line', label: 'Dashboard', href: '/admin' },
    { icon: 'fa-chart-bar', label: 'Statistiques', href: '/admin/statistics' },
    { icon: 'fa-shopping-cart', label: 'Commandes', href: '/admin/orders' },
    { icon: 'fa-box', label: 'Produits', href: '/admin/products' },
    { icon: 'fa-tags', label: 'Categories', href: '/admin/categories' },
    { icon: 'fa-certificate', label: 'Certifications', href: '/admin/certifications' },
    { icon: 'fa-weight-hanging', label: 'Grammages', href: '/admin/weights' },
    { icon: 'fa-percent', label: 'Promotions', href: '/admin/promotions' },
    { icon: 'fa-users', label: 'Clients', href: '/admin/customers' },
    { icon: 'fa-cog', label: 'Parametres', href: '/admin/settings' },
  ];

  return (
    <aside className="w-64 bg-espresso text-white min-h-screen fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <Link href="/admin" className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-caramel rounded-xl flex items-center justify-center">
            <i className="fas fa-mug-hot text-espresso text-lg"></i>
          </div>
          <div>
            <h1 className="font-display text-xl">La Brûlerie</h1>
            <p className="text-xs text-white/50">Administration</p>
          </div>
        </Link>
      </div>

      {/* User Info */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-caramel to-copper flex items-center justify-center text-white font-bold text-sm">
            {user?.firstname?.[0]}{user?.lastname?.[0]}
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm">{user?.firstname} {user?.lastname}</p>
            <p className="text-xs text-white/50">Administrateur</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-caramel text-espresso font-semibold'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <i className={`fas ${item.icon} w-5`}></i>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Actions */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
        <Link
          href="/"
          className="flex items-center space-x-3 px-4 py-3 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all mb-2"
        >
          <i className="fas fa-external-link-alt w-5"></i>
          <span>Voir le site</span>
        </Link>
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-white/70 hover:bg-error/20 hover:text-error transition-all"
        >
          <i className="fas fa-sign-out-alt w-5"></i>
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
