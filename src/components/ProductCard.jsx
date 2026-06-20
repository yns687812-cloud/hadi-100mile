import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { CURRENCY } from '../config';

/**
 * ============================================================
 * PRODUCT CARD — Carte produit dans le catalogue
 * ============================================================
 * Affiche l'image, le titre, le prix, les badges et le bouton Commander.
 * 
 * 🔐 MODE ADMIN :
 * Si isAdmin est true, affiche des boutons Modifier (crayon) et
 * Supprimer (poubelle) en haut à droite de la carte.
 * 
 * 🎨 PERSONNALISATION :
 * - bg-primary / hover:bg-primary-hover : couleur du bouton "Commander"
 * - bg-promo / bg-new : couleurs des badges
 * ============================================================
 */
export default function ProductCard({ product, onOrder, onEdit, onDelete }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { isAdmin } = useAuth();
  
  const hasPromo = product.oldPrice && product.oldPrice > product.price;
  const discount = hasPromo
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Supprimer « ${product.title} » ?\nCette action est irréversible.`)) {
      onDelete(product.id);
    }
  };

  return (
    <div
      className="bg-surface rounded-lg shadow-sm border border-border overflow-hidden
                 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 group flex flex-col relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* ── Boutons Admin (Modifier / Supprimer) ── */}
      {isAdmin && (
        <div className="absolute top-2 right-2 z-10 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(product); }}
            title="Modifier"
            className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur-sm shadow-md border border-border
                       flex items-center justify-center text-[#bd9a5f] hover:bg-[#bd9a5f] hover:text-white
                       transition-all duration-200 hover:scale-110"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={handleDelete}
            title="Supprimer"
            className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur-sm shadow-md border border-red-200
                       flex items-center justify-center text-red-400 hover:bg-red-500 hover:text-white hover:border-red-500
                       transition-all duration-200 hover:scale-110"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )}

      {/* Image du produit */}
      <div className="relative aspect-[4/5] overflow-hidden bg-surface-tertiary">
        {!imageLoaded && (
          <div className="absolute inset-0 bg-surface-tertiary animate-pulse" />
        )}
        
        <img
          src={product.images[0]}
          alt={product.title}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transition-transform duration-500
                     ${isHovered ? 'scale-105' : 'scale-100'}
                     ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1.5">
          {hasPromo && (
            <span className="px-2 py-0.5 bg-promo text-text-inverse text-[11px] font-semibold 
                           rounded-md animate-pulse-badge shadow-sm">
              -{discount}%
            </span>
          )}
          {product.isNew && (
            <span className="px-2 py-0.5 bg-new text-text-inverse text-[11px] font-semibold 
                           rounded-md shadow-sm">
              Nouveau
            </span>
          )}
        </div>
      </div>

      {/* Infos produit */}
      <div className="p-4 flex flex-col flex-1 bg-white">
        <p className="text-[10px] text-promo font-bold uppercase tracking-widest mb-1.5">
          {product.category}
        </p>
        
        <h3 className="text-sm font-semibold text-text-primary leading-snug mb-2.5 line-clamp-2 flex-1 tracking-tight">
          {product.title}
        </h3>

        {/* Prix */}
        <div className="flex items-baseline gap-2 mb-4">
          <span className="text-base font-extrabold text-primary">
            {product.price.toLocaleString('fr-FR')} {CURRENCY}
          </span>
          {hasPromo && (
            <span className="text-xs text-text-muted line-through font-light">
              {product.oldPrice.toLocaleString('fr-FR')} {CURRENCY}
            </span>
          )}
        </div>

        {/* Bouton Commander (Client) ou Modifier (Admin) */}
        {isAdmin ? (
          <button
            onClick={() => onEdit(product)}
            className="w-full py-2.5 bg-[#bd9a5f]/10 text-[#bd9a5f] border border-[#bd9a5f]/20 text-xs font-semibold uppercase tracking-wider
                       rounded-lg transition-all duration-300
                       hover:bg-[#bd9a5f] hover:text-white active:scale-[0.97]"
          >
            ✏️ Modifier ce produit
          </button>
        ) : (
          <button
            onClick={() => onOrder(product)}
            className="w-full py-2.5 bg-primary text-text-inverse text-xs font-semibold uppercase tracking-wider
                       rounded-lg transition-all duration-300
                       hover:bg-[#bd9a5f] hover:shadow-lg hover:shadow-[#bd9a5f]/25 active:scale-[0.97]
                       focus:outline-none focus:ring-2 focus:ring-[#bd9a5f]/30"
          >
            Commander
          </button>
        )}
      </div>
    </div>
  );
}
