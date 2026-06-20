import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Catalog from './components/Catalog';
import WhatsAppButton from './components/WhatsAppButton';
import Login from './pages/Login';
import { useAuth } from './context/AuthContext';
import { fetchProducts, saveProducts } from './services/storage';
import { STORE_NAME } from './config';
import './index.css';

/**
 * ============================================================
 * APP — Composant principal de l'application
 * ============================================================
 * Assemble tous les composants : Header, Catalog, WhatsAppButton.
 * Gère le CRUD des produits via le storage service.
 * 
 * 🎨 PERSONNALISATION GLOBALE :
 * 1. config.js      → Nom de la boutique, numéro WhatsApp, devise
 * 2. index.css      → Variables de couleurs du thème (@theme)
 * 3. .env           → Identifiants admin + JSONBin + Cloudinary
 * 4. wilayas.js     → Wilayas/Communes disponibles pour la livraison
 * ============================================================
 */
export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState(null); // 'saving' | 'saved' | 'error'
  const { isAdmin } = useAuth();

  // ── Chargement initial ──
  useEffect(() => {
    fetchProducts()
      .then(data => { setProducts(data); setIsLoading(false); })
      .catch(err => { console.error('Erreur chargement:', err); setIsLoading(false); });
  }, []);

  // ── Sauvegarde persistante ──
  const handleSave = useCallback(async (updatedProducts) => {
    setProducts(updatedProducts);
    setSaveStatus('saving');
    try {
      await saveProducts(updatedProducts);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (err) {
      console.error('Erreur sauvegarde:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  }, []);

  // ── CRUD Produits ──
  const addProduct = useCallback(async (product) => {
    const updated = [...products, product];
    await handleSave(updated);
  }, [products, handleSave]);

  const updateProduct = useCallback(async (product) => {
    const updated = products.map(p => p.id === product.id ? product : p);
    await handleSave(updated);
  }, [products, handleSave]);

  const deleteProduct = useCallback(async (productId) => {
    const updated = products.filter(p => p.id !== productId);
    await handleSave(updated);
  }, [products, handleSave]);

  // ── Page principale (boutique) ──
  const StorePage = () => (
    <div className="min-h-screen bg-surface-secondary">
      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* Indicateur de sauvegarde admin */}
      {isAdmin && saveStatus && (
        <div className={`fixed top-0 left-0 right-0 z-[60] text-center py-2 text-xs font-semibold tracking-wider uppercase transition-all duration-300 ${
          saveStatus === 'saving' ? 'bg-[#bd9a5f] text-white' :
          saveStatus === 'saved' ? 'bg-green-500 text-white' :
          'bg-red-500 text-white'
        }`}>
          {saveStatus === 'saving' && '⏳ Sauvegarde en cours...'}
          {saveStatus === 'saved' && '✅ Produits sauvegardés avec succès'}
          {saveStatus === 'error' && '❌ Erreur de sauvegarde — Réessayez'}
        </div>
      )}

      <Catalog
        products={products}
        searchQuery={searchQuery}
        onAddProduct={addProduct}
        onUpdateProduct={updateProduct}
        onDeleteProduct={deleteProduct}
      />

      <WhatsAppButton />

      {/* Footer */}
      <footer className="border-t border-border bg-black text-white py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-white/10 text-center md:text-left">
            <div className="flex flex-col items-center md:items-start gap-2">
              <span className="text-xl">🚚</span>
              <h4 className="text-sm font-bold tracking-wider uppercase">Livraison 58 Wilayas</h4>
              <p className="text-xs text-text-muted">Chez vous ou au point relais le plus proche dans les meilleurs délais.</p>
            </div>
            <div className="flex flex-col items-center md:items-start gap-2">
              <span className="text-xl">🤝</span>
              <h4 className="text-sm font-bold tracking-wider uppercase">Paiement à la réception</h4>
              <p className="text-xs text-text-muted">Achetez en toute confiance. Vous ne payez que lorsque vous recevez votre colis.</p>
            </div>
            <div className="flex flex-col items-center md:items-start gap-2">
              <span className="text-xl">📞</span>
              <h4 className="text-sm font-bold tracking-wider uppercase">Service Client Réactif</h4>
              <p className="text-xs text-text-muted">Besoin d'aide ? Contactez-nous instantanément via notre bouton WhatsApp.</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 text-center md:text-left">
            <div>
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <div className="w-6 h-6 rounded bg-white text-black flex items-center justify-center text-xs font-black">🛍️</div>
                <span className="font-extrabold tracking-tighter text-lg uppercase">{STORE_NAME}</span>
              </div>
              <p className="text-xs text-text-muted max-w-md">
                Votre destination mode et accessoires premium en Algérie. Les meilleurs produits sélectionnés pour vous.
              </p>
            </div>
            <div className="text-xs text-text-muted flex flex-col items-center md:items-end gap-1">
              <p>© {new Date().getFullYear()} {STORE_NAME}. Tous droits réservés.</p>
              <p className="flex items-center gap-1.5 mt-1">
                <span>Fait avec passion pour l'Algérie</span>
                <span className="inline-block text-sm">🇩🇿</span>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/*" element={<StorePage />} />
    </Routes>
  );
}
