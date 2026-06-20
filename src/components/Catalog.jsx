import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import ProductCard from './ProductCard';
import ProductModal from './ProductModal';
import AdminProductModal from './AdminProductModal';

/**
 * ============================================================
 * CATALOG — Catalogue de produits
 * ============================================================
 * Affiche la grille de produits avec filtres par catégorie
 * et tri (Nouveautés, Prix croissant/décroissant).
 * 
 * 🔐 MODE ADMIN :
 * - Bouton flottant "+" pour ajouter un produit
 * - Boutons edit/delete sur chaque carte
 * - Modale d'édition AdminProductModal
 * 
 * 🎨 PERSONNALISATION :
 * - bg-primary : couleur du filtre actif
 * - Grille : grid-cols-2 mobile, md:grid-cols-3, lg:grid-cols-4
 * ============================================================
 */
export default function Catalog({ products, searchQuery, onAddProduct, onUpdateProduct, onDeleteProduct }) {
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [sortBy, setSortBy] = useState('default');
  const [selectedProduct, setSelectedProduct] = useState(null); // Modale commande client
  const [editingProduct, setEditingProduct] = useState(null);   // Modale édition admin
  const [showAddModal, setShowAddModal] = useState(false);      // Modale ajout admin
  const { isAdmin } = useAuth();

  // Extraire les catégories uniques
  const categories = useMemo(() => {
    const cats = [...new Set(products.map((p) => p.category))];
    return ['Tous', ...cats.sort()];
  }, [products]);

  // Filtrage et tri des produits
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Filtre par recherche textuelle
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    // Filtre par catégorie
    if (selectedCategory !== 'Tous') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Tri
    switch (sortBy) {
      case 'new':
        result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      default:
        break;
    }

    return result;
  }, [products, searchQuery, selectedCategory, sortBy]);

  // ── Handlers Admin ──
  const handleSaveEdit = async (product) => {
    await onUpdateProduct(product);
    setEditingProduct(null);
  };

  const handleSaveNew = async (product) => {
    await onAddProduct(product);
    setShowAddModal(false);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      {/* ── Section Hero Luxury ── */}
      <div className="relative rounded-2xl overflow-hidden bg-[#0c0c0e] text-white border border-border/10 shadow-2xl py-12 px-6 md:px-12 md:py-20 flex flex-col justify-center">
        <div className="absolute right-0 top-0 w-80 h-80 rounded-full bg-promo/5 blur-3xl pointer-events-none -mr-16 -mt-16" />
        <div className="absolute left-1/3 bottom-0 w-60 h-60 rounded-full bg-white/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-4 text-left">
          <span className="inline-block px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-promo bg-promo/10 rounded-full">
            ✨ Collection Exclusive 2026
          </span>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-serif font-semibold tracking-tight text-white leading-tight">
            L'élégance à portée <br className="hidden md:inline" />de clic.
          </h2>
          <p className="text-sm md:text-base text-text-muted font-light max-w-lg leading-relaxed">
            Découvrez nos pièces minutieusement sélectionnées. Des produits haut de gamme conçus pour sublimer votre style au quotidien.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button 
              onClick={() => {
                const el = document.getElementById('products-grid');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3 bg-[#bd9a5f] hover:bg-[#bd9a5f]/95 text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-all duration-300 shadow-lg shadow-[#bd9a5f]/25 active:scale-95"
            >
              Découvrir la Collection
            </button>
            <div className="flex items-center gap-1.5 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-xs font-semibold tracking-wider uppercase text-text-muted">
              🇩🇿 Paiement à la réception
            </div>
          </div>
        </div>
      </div>

      {/* ── Bandeau de confiance animé ── */}
      <div className="overflow-hidden bg-surface border border-border rounded-xl py-3">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex items-center gap-10 px-5 text-xs font-medium text-text-secondary tracking-wide uppercase shrink-0">
              <span className="flex items-center gap-2">🚚 Livraison 58 Wilayas</span>
              <span className="text-border">•</span>
              <span className="flex items-center gap-2">💰 Paiement à la livraison</span>
              <span className="text-border">•</span>
              <span className="flex items-center gap-2">✅ Produits Authentiques</span>
              <span className="text-border">•</span>
              <span className="flex items-center gap-2">🔄 Échange sous 48h</span>
              <span className="text-border">•</span>
              <span className="flex items-center gap-2">📞 Support 7j/7</span>
              <span className="text-border">•</span>
            </div>
          ))}
        </div>
      </div>

      <div id="products-grid" className="scroll-mt-24" />

      {/* ── Titre de section + Filtres ── */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-serif font-semibold tracking-tight text-text-primary">
              Nos Produits
            </h2>
            <p className="text-sm text-text-muted mt-1">
              {filteredProducts.length} article{filteredProducts.length > 1 ? 's' : ''} disponible{filteredProducts.length > 1 ? 's' : ''}
              {searchQuery && (
                <span> pour « <span className="font-medium text-text-primary">{searchQuery}</span> »</span>
              )}
            </p>
          </div>

          {/* Menu de tri */}
          <div className="shrink-0">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg border border-border bg-surface text-text-primary
                         appearance-none cursor-pointer
                         focus:outline-none focus:ring-2 focus:ring-[#bd9a5f]/20 focus:border-[#bd9a5f]
                         transition-all duration-200"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%236b7280' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 12px center',
                paddingRight: '32px',
              }}
            >
              <option value="default">Trier par</option>
              <option value="new">Nouveautés</option>
              <option value="price-asc">Prix : Croissant</option>
              <option value="price-desc">Prix : Décroissant</option>
            </select>
          </div>
        </div>

        {/* Filtres par catégorie */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 text-xs font-semibold uppercase tracking-wider rounded-full whitespace-nowrap transition-all duration-300 shrink-0 ${
                selectedCategory === cat
                  ? 'bg-primary text-text-inverse shadow-lg shadow-primary/15'
                  : 'bg-surface border border-border text-text-secondary hover:bg-primary hover:text-text-inverse hover:border-primary hover:shadow-md'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu de tri (mobile) */}
        <div className="shrink-0">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 text-sm rounded-lg border border-border bg-surface text-text-primary
                       appearance-none cursor-pointer
                       focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
                       transition-all duration-200"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%236b7280' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 12px center',
              paddingRight: '32px',
            }}
          >
            <option value="default">Trier par</option>
            <option value="new">Nouveautés</option>
            <option value="price-asc">Prix : Croissant</option>
            <option value="price-desc">Prix : Décroissant</option>
          </select>
        </div>
      </div>

      {/* ── Compteur de résultats ── */}
      <p className="text-sm text-text-muted mb-4">
        {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''} trouvé{filteredProducts.length > 1 ? 's' : ''}
        {searchQuery && (
          <span> pour « <span className="font-medium text-text-primary">{searchQuery}</span> »</span>
        )}
      </p>

      {/* ── Grille de produits ── */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOrder={setSelectedProduct}
              onEdit={setEditingProduct}
              onDelete={onDeleteProduct}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <svg className="w-16 h-16 text-text-muted mb-4 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p className="text-text-secondary font-medium">Aucun produit trouvé</p>
          <p className="text-text-muted text-sm mt-1">Essayez avec d'autres mots-clés ou filtres</p>
        </div>
      )}

      {/* ── Modale de commande (Client) ── */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* ── Modale d'édition (Admin) ── */}
      {editingProduct && (
        <AdminProductModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={handleSaveEdit}
        />
      )}

      {/* ── Modale d'ajout (Admin) ── */}
      {showAddModal && (
        <AdminProductModal
          product={null}
          onClose={() => setShowAddModal(false)}
          onSave={handleSaveNew}
        />
      )}

      {/* ── FAB Ajouter un produit (Admin) ── */}
      {isAdmin && (
        <button
          onClick={() => setShowAddModal(true)}
          title="Ajouter un nouveau produit"
          className="fixed bottom-24 right-5 z-40 w-14 h-14 rounded-full bg-[#bd9a5f] text-white shadow-xl shadow-[#bd9a5f]/30
                     flex items-center justify-center
                     hover:bg-[#a8884f] hover:scale-110 active:scale-95
                     transition-all duration-300 group"
        >
          <svg className="w-7 h-7 transition-transform duration-300 group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}
    </main>
  );
}
