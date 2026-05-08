'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

interface PromoCode {
  id: number;
  code: string;
  type: 'percentage' | 'fixed' | 'free_shipping' | 'free_gift';
  value: string | null;
  minCartAmount: string | null;
  freeGiftProductId: number | null;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  usageCount: number;
  perUserLimit: number | null;
  isActive: boolean;
  createdAt: string;
}

const blankForm = {
  code: '',
  type: 'percentage' as PromoCode['type'],
  value: '',
  minCartAmount: '',
  freeGiftProductId: '',
  startsAt: '',
  expiresAt: '',
  usageLimit: '',
  perUserLimit: '1',
  isActive: true,
};

export default function AdminPromoCodesPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, token } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [codes, setCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/promo-codes');
    }
  }, [mounted, isAuthenticated, isAdmin, router]);

  useEffect(() => {
    if (mounted && isAuthenticated && isAdmin) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, isAuthenticated, isAdmin]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/promo-codes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCodes(data.promoCodes || []);
      }
    } finally {
      setLoading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const body: Record<string, unknown> = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      isActive: form.isActive,
    };
    if (form.value) body.value = form.value;
    if (form.minCartAmount) body.minCartAmount = form.minCartAmount;
    if (form.freeGiftProductId) body.freeGiftProductId = Number(form.freeGiftProductId);
    if (form.startsAt) body.startsAt = form.startsAt;
    if (form.expiresAt) body.expiresAt = form.expiresAt;
    if (form.usageLimit) body.usageLimit = Number(form.usageLimit);
    if (form.perUserLimit) body.perUserLimit = Number(form.perUserLimit);

    const url = editingId ? `${API_URL}/promo-codes/${editingId}` : `${API_URL}/promo-codes`;
    const method = editingId ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback(data.error || 'Echec de l\'enregistrement');
      return;
    }
    setForm(blankForm);
    setEditingId(null);
    setFeedback(editingId ? 'Code mis a jour' : 'Code cree');
    load();
  };

  const startEdit = (c: PromoCode) => {
    setEditingId(c.id);
    setForm({
      code: c.code,
      type: c.type,
      value: c.value ?? '',
      minCartAmount: c.minCartAmount ?? '',
      freeGiftProductId: c.freeGiftProductId ? String(c.freeGiftProductId) : '',
      startsAt: c.startsAt ? c.startsAt.slice(0, 16) : '',
      expiresAt: c.expiresAt ? c.expiresAt.slice(0, 16) : '',
      usageLimit: c.usageLimit !== null ? String(c.usageLimit) : '',
      perUserLimit: c.perUserLimit !== null ? String(c.perUserLimit) : '',
      isActive: c.isActive,
    });
  };

  const remove = async (id: number) => {
    if (!confirm('Supprimer ce code promo ?')) return;
    await fetch(`${API_URL}/promo-codes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    load();
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin" />
      </div>
    );
  }
  if (!isAuthenticated || !isAdmin) return null;

  return (
    <div className="flex min-h-screen bg-crema">
      <AdminSidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl text-espresso mb-2">Codes promo</h1>
          <p className="text-muted">Gestion des codes promotionnels</p>
        </div>

        {feedback && <div className="mb-4 p-3 rounded-lg bg-info/10 text-info text-sm">{feedback}</div>}

        <form onSubmit={submit} className="bg-white rounded-2xl shadow-soft p-6 mb-8 grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm mb-1">Code</label>
            <input className="input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm mb-1">Type</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as PromoCode['type'] })}>
              <option value="percentage">Pourcentage</option>
              <option value="fixed">Montant fixe</option>
              <option value="free_shipping">Frais de port offerts</option>
              <option value="free_gift">Cadeau offert</option>
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1">Valeur (% ou €)</label>
            <input className="input" type="number" step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">Panier min (€)</label>
            <input className="input" type="number" step="0.01" value={form.minCartAmount} onChange={(e) => setForm({ ...form, minCartAmount: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">ID produit cadeau</label>
            <input className="input" type="number" value={form.freeGiftProductId} onChange={(e) => setForm({ ...form, freeGiftProductId: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">Limite globale</label>
            <input className="input" type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">Limite par utilisateur</label>
            <input className="input" type="number" value={form.perUserLimit} onChange={(e) => setForm({ ...form, perUserLimit: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">Debut</label>
            <input className="input" type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">Expiration</label>
            <input className="input" type="datetime-local" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
          </div>
          <div className="flex items-center gap-2">
            <input id="isActive" type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            <label htmlFor="isActive" className="text-sm">Actif</label>
          </div>
          <div className="md:col-span-2 flex gap-3">
            <button type="submit" className="px-5 py-2 bg-espresso text-white rounded-lg hover:bg-roast">
              {editingId ? 'Mettre a jour' : 'Creer'}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setForm(blankForm); }} className="px-5 py-2 border border-border rounded-lg">
                Annuler
              </button>
            )}
          </div>
        </form>

        <div className="bg-white rounded-2xl shadow-soft p-6">
          {loading ? (
            <p className="text-muted">Chargement…</p>
          ) : codes.length === 0 ? (
            <p className="text-muted">Aucun code pour le moment.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-muted border-b border-border">
                <tr>
                  <th className="py-2">Code</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Valeur</th>
                  <th className="py-2">Panier min</th>
                  <th className="py-2">Util. / lim.</th>
                  <th className="py-2">Expire</th>
                  <th className="py-2">Actif</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {codes.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-b-0">
                    <td className="py-2 font-semibold">{c.code}</td>
                    <td className="py-2">{c.type}</td>
                    <td className="py-2">{c.value ?? '—'}</td>
                    <td className="py-2">{c.minCartAmount ? `${c.minCartAmount} €` : '—'}</td>
                    <td className="py-2">{c.usageCount} / {c.usageLimit ?? '∞'}</td>
                    <td className="py-2">{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('fr-FR') : '—'}</td>
                    <td className="py-2">{c.isActive ? 'Oui' : 'Non'}</td>
                    <td className="py-2 text-right">
                      <button onClick={() => startEdit(c)} className="text-caramel hover:underline mr-3">Editer</button>
                      <button onClick={() => remove(c.id)} className="text-error hover:underline">Supprimer</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
