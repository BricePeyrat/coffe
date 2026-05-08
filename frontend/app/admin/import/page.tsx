'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

interface ImportResult {
  success: boolean;
  type: string;
  file: string;
  dryRun: boolean;
  stats: Record<string, number>;
  output: string;
  errors: string | null;
}

const IMPORT_TYPES = [
  {
    id: 'products',
    label: 'Produits',
    icon: 'fa-box',
    description: 'Import du catalogue produits depuis la caisse',
    accept: '.csv',
  },
  {
    id: 'customers',
    label: 'Clients',
    icon: 'fa-users',
    description: 'Import des clients depuis la caisse',
    accept: '.csv',
  },
  {
    id: 'sales',
    label: 'Ventes',
    icon: 'fa-receipt',
    description: 'Import des ventes/tickets depuis la caisse',
    accept: '.csv',
  },
];

export default function AdminImportPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, token } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [selectedType, setSelectedType] = useState('products');
  const [file, setFile] = useState<File | null>(null);
  const [dryRun, setDryRun] = useState(true);
  const [update, setUpdate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [history, setHistory] = useState<ImportResult[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/import');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  const handleUpload = useCallback(async () => {
    if (!file || !token) return;

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', selectedType);
    formData.append('dryRun', dryRun ? '1' : '0');
    formData.append('update', update ? '1' : '0');

    try {
      const response = await fetch(`${API_URL}/admin/import/caisse/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data: ImportResult = await response.json();
      setResult(data);
      setHistory((prev) => [data, ...prev].slice(0, 10));
    } catch (error) {
      setResult({
        success: false,
        type: selectedType,
        file: file.name,
        dryRun,
        stats: {},
        output: '',
        errors: 'Erreur de connexion au serveur',
      });
    } finally {
      setLoading(false);
    }
  }, [file, token, selectedType, dryRun, update]);

  if (!mounted || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-crema">
      <AdminSidebar />
      <main className="ml-0 md:ml-64 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-espresso mb-2">Import Caisse</h1>
          <p className="text-espresso/60 mb-8">
            Importez les donnees de votre logiciel de caisse (produits, clients, ventes)
          </p>

          {/* Type selector */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {IMPORT_TYPES.map((type) => (
              <button
                key={type.id}
                onClick={() => {
                  setSelectedType(type.id);
                  setFile(null);
                  setResult(null);
                }}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  selectedType === type.id
                    ? 'border-caramel bg-caramel/5'
                    : 'border-espresso/10 hover:border-caramel/50'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <i className={`fas ${type.icon} text-lg ${
                    selectedType === type.id ? 'text-caramel' : 'text-espresso/40'
                  }`}></i>
                  <span className="font-semibold text-espresso">{type.label}</span>
                </div>
                <p className="text-sm text-espresso/60">{type.description}</p>
              </button>
            ))}
          </div>

          {/* Upload form */}
          <div className="bg-white rounded-xl border border-espresso/10 p-6 mb-8">
            <h2 className="text-lg font-semibold text-espresso mb-4">
              Fichier CSV - {IMPORT_TYPES.find((t) => t.id === selectedType)?.label}
            </h2>

            {/* File input */}
            <div className="mb-6">
              <label
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-colors hover:border-caramel/50 border-espresso/20"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  {file ? (
                    <>
                      <i className="fas fa-file-csv text-2xl text-caramel mb-2"></i>
                      <p className="text-sm text-espresso font-medium">{file.name}</p>
                      <p className="text-xs text-espresso/40">
                        {(file.size / 1024).toFixed(1)} Ko
                      </p>
                    </>
                  ) : (
                    <>
                      <i className="fas fa-cloud-upload-alt text-2xl text-espresso/30 mb-2"></i>
                      <p className="text-sm text-espresso/60">
                        Cliquez ou glissez votre fichier CSV ici
                      </p>
                    </>
                  )}
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept=".csv"
                  onChange={(e) => {
                    setFile(e.target.files?.[0] || null);
                    setResult(null);
                  }}
                />
              </label>
            </div>

            {/* Options */}
            <div className="flex flex-wrap gap-6 mb-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dryRun}
                  onChange={(e) => setDryRun(e.target.checked)}
                  className="w-4 h-4 rounded border-espresso/30 text-caramel focus:ring-caramel"
                />
                <span className="text-sm text-espresso">
                  Mode test (dry-run)
                </span>
              </label>

              {selectedType !== 'sales' && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={update}
                    onChange={(e) => setUpdate(e.target.checked)}
                    className="w-4 h-4 rounded border-espresso/30 text-caramel focus:ring-caramel"
                  />
                  <span className="text-sm text-espresso">
                    Mettre a jour les existants
                  </span>
                </label>
              )}
            </div>

            {/* Submit */}
            <button
              onClick={handleUpload}
              disabled={!file || loading}
              className={`w-full py-3 px-4 rounded-xl font-semibold text-white transition-all ${
                !file || loading
                  ? 'bg-espresso/30 cursor-not-allowed'
                  : 'bg-caramel hover:bg-caramel/90'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Import en cours...
                </span>
              ) : dryRun ? (
                'Tester l\'import (dry-run)'
              ) : (
                'Lancer l\'import'
              )}
            </button>
          </div>

          {/* Result */}
          {result && (
            <div
              className={`rounded-xl border p-6 mb-8 ${
                result.success
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-4">
                <i
                  className={`fas ${
                    result.success ? 'fa-check-circle text-green-600' : 'fa-exclamation-circle text-red-600'
                  } text-lg`}
                ></i>
                <h3 className="font-semibold text-espresso">
                  {result.success ? 'Import reussi' : 'Erreur lors de l\'import'}
                  {result.dryRun && ' (dry-run)'}
                </h3>
              </div>

              {/* Stats */}
              {Object.keys(result.stats).length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  {Object.entries(result.stats).map(([key, value]) => (
                    <div key={key} className="bg-white/60 rounded-lg p-3 text-center">
                      <div className="text-xl font-bold text-espresso">{value}</div>
                      <div className="text-xs text-espresso/60">
                        {key.replace(/_/g, ' ')}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Output details */}
              {result.output && (
                <details className="mt-4">
                  <summary className="text-sm text-espresso/60 cursor-pointer hover:text-espresso">
                    Details de l'execution
                  </summary>
                  <pre className="mt-2 p-3 bg-espresso/5 rounded-lg text-xs text-espresso/80 overflow-x-auto whitespace-pre-wrap max-h-64 overflow-y-auto">
                    {result.output}
                  </pre>
                </details>
              )}

              {result.errors && (
                <details className="mt-2">
                  <summary className="text-sm text-red-600 cursor-pointer hover:text-red-800">
                    Erreurs
                  </summary>
                  <pre className="mt-2 p-3 bg-red-100 rounded-lg text-xs text-red-800 overflow-x-auto whitespace-pre-wrap max-h-64 overflow-y-auto">
                    {result.errors}
                  </pre>
                </details>
              )}
            </div>
          )}

          {/* History */}
          {history.length > 1 && (
            <div className="bg-white rounded-xl border border-espresso/10 p-6">
              <h3 className="font-semibold text-espresso mb-4">Historique de la session</h3>
              <div className="space-y-2">
                {history.slice(1).map((h, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-lg bg-espresso/5"
                  >
                    <div className="flex items-center gap-2">
                      <i
                        className={`fas ${
                          h.success ? 'fa-check text-green-600' : 'fa-times text-red-600'
                        } text-sm`}
                      ></i>
                      <span className="text-sm text-espresso">
                        {h.type} - {h.file}
                      </span>
                      {h.dryRun && (
                        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                          dry-run
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-espresso/40">
                      {Object.entries(h.stats)
                        .map(([k, v]) => `${v} ${k}`)
                        .join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
