import React, { useState, useEffect, useCallback } from 'react';
import { SELLER_PHONE, CURRENCY } from '../config';
import wilayasData from '../data/wilayas';

/**
 * ============================================================
 * PRODUCT MODAL — Modale de commande détaillée
 * ============================================================
 * Bottom-sheet plein écran sur mobile, popup centrée sur PC.
 * Contient : galerie d'images, sélections produit, formulaire client,
 * livraison, et bouton de confirmation avec redirection WhatsApp.
 * 
 * 🎨 PERSONNALISATION :
 * - bg-primary : couleur du bouton de confirmation
 * - focus:ring-primary : couleur des focus des inputs
 * ============================================================
 */
export default function ProductModal({ product, onClose }) {
  // ── État du carrousel ──
  const [currentImage, setCurrentImage] = useState(0);

  // ── Sélections produit ──
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  // ── Formulaire client ──
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');

  // ── Livraison ──
  const [selectedWilaya, setSelectedWilaya] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [deliveryType, setDeliveryType] = useState('domicile');

  // ── Validation ──
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Communes de la wilaya sélectionnée
  const communes = selectedWilaya
    ? wilayasData.find((w) => w.name === selectedWilaya)?.communes || []
    : [];

  // Prix total calculé
  const totalPrice = product.price * quantity;

  const hasColors = product.colors && product.colors.length > 0;
  const hasSizes = product.sizes && product.sizes.length > 0;

  // Bloquer le scroll du body
  useEffect(() => {
    document.body.classList.add('modal-open');
    return () => document.body.classList.remove('modal-open');
  }, []);

  // Fermer avec Escape
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  // Quand la wilaya change, réinitialiser la commune
  useEffect(() => {
    setSelectedCommune('');
  }, [selectedWilaya]);

  // ── Validation ──
  const validate = useCallback(() => {
    const newErrors = {};
    if (hasColors && !selectedColor) newErrors.color = 'Veuillez choisir une couleur';
    if (hasSizes && !selectedSize) newErrors.size = 'Veuillez choisir une taille';
    if (!clientName.trim()) newErrors.name = 'Le nom est obligatoire';
    if (!clientPhone.trim()) newErrors.phone = 'Le numéro de téléphone est obligatoire';
    else if (!/^(0[567]\d{8})$/.test(clientPhone.trim()))
      newErrors.phone = 'Numéro invalide (ex: 0555123456)';
    if (!selectedWilaya) newErrors.wilaya = 'Veuillez sélectionner une wilaya';
    if (!selectedCommune) newErrors.commune = 'Veuillez sélectionner une commune';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [hasColors, hasSizes, selectedColor, selectedSize, clientName, clientPhone, selectedWilaya, selectedCommune]);

  // ── Soumission — Génération du message WhatsApp ──
  const handleSubmit = () => {
    if (!validate()) return;
    setIsSubmitting(true);

    const deliveryLabel = deliveryType === 'domicile'
      ? 'Livraison à domicile'
      : 'Point relais / Stop Desk';

    // Construction des lignes conditionnelles pour taille/couleur
    let productDetails = '';
    if (hasSizes && hasColors) {
      productDetails = `Taille : ${selectedSize} | Couleur : ${selectedColor}`;
    } else if (hasSizes) {
      productDetails = `Taille : ${selectedSize}`;
    } else if (hasColors) {
      productDetails = `Couleur : ${selectedColor}`;
    }

    const message = [
      'Nouvelle Commande 📦',
      '',
      '-- Produit --',
      `Réf : ${product.title}`,
      `Prix U. : ${product.price.toLocaleString('fr-FR')} ${CURRENCY}`,
      `Quantité : ${quantity}`,
      productDetails,
      '',
      '-- Client --',
      `Nom : ${clientName.trim()}`,
      `Tél : ${clientPhone.trim()}`,
      `Adresse : ${selectedWilaya}, ${selectedCommune}`,
      `Livraison : ${deliveryLabel}`,
      '',
      `-- TOTAL : ${totalPrice.toLocaleString('fr-FR')} ${CURRENCY} --`,
    ]
      .filter((line) => line !== undefined)
      .join('\n');

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${SELLER_PHONE}?text=${encoded}`, '_blank');

    setTimeout(() => setIsSubmitting(false), 1000);
  };

  return (
    <>
      {/* Overlay */}
      <div className="modal-overlay" onClick={onClose} />

      {/* Modale — Bottom-sheet mobile / Popup desktop */}
      <div
        className="fixed inset-0 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2
                   z-50 bg-surface md:rounded-2xl md:shadow-2xl
                   md:max-w-lg md:w-[95vw] md:max-h-[90vh]
                   flex flex-col overflow-hidden
                   animate-slide-up md:animate-scale-in"
        role="dialog"
        aria-modal="true"
        aria-label={`Commander ${product.title}`}
      >
        {/* ── Barre supérieure ── */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface shrink-0">
          <h2 className="text-base font-semibold text-text-primary truncate pr-4">
            Commander
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-tertiary transition-colors shrink-0"
            aria-label="Fermer"
          >
            <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* ── Contenu scrollable ── */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="px-4 py-4 space-y-5">

            {/* ─── Galerie d'images ─── */}
            <div>
              <div className="relative aspect-square rounded-xl overflow-hidden bg-surface-tertiary">
                <img
                  src={product.images[currentImage]}
                  alt={`${product.title} - Image ${currentImage + 1}`}
                  className="w-full h-full object-cover transition-opacity duration-300"
                />

                {/* Flèches de navigation */}
                {product.images.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentImage((prev) => (prev === 0 ? product.images.length - 1 : prev - 1))}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-surface/80 backdrop-blur-sm
                                 rounded-full flex items-center justify-center shadow-md
                                 hover:bg-surface transition-colors"
                      aria-label="Image précédente"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setCurrentImage((prev) => (prev === product.images.length - 1 ? 0 : prev + 1))}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-surface/80 backdrop-blur-sm
                                 rounded-full flex items-center justify-center shadow-md
                                 hover:bg-surface transition-colors"
                      aria-label="Image suivante"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </>
                )}

                {/* Indicateurs */}
                {product.images.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {product.images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImage(idx)}
                        className={`w-2 h-2 rounded-full transition-all duration-200 ${
                          idx === currentImage
                            ? 'bg-primary w-5'
                            : 'bg-surface/60 hover:bg-surface/80'
                        }`}
                        aria-label={`Voir image ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Mini-thumbnails */}
              {product.images.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImage(idx)}
                      className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                        idx === currentImage
                          ? 'border-primary shadow-sm'
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ─── Infos produit ─── */}
            <div>
              <p className="text-xs text-text-muted uppercase tracking-wider mb-1">{product.category}</p>
              <h3 className="text-lg font-bold text-text-primary">{product.title}</h3>
              <p className="text-sm text-text-secondary mt-1 leading-relaxed">{product.description}</p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-xl font-bold text-text-primary">
                  {product.price.toLocaleString('fr-FR')} {CURRENCY}
                </span>
                {product.oldPrice && product.oldPrice > product.price && (
                  <span className="text-sm text-text-muted line-through">
                    {product.oldPrice.toLocaleString('fr-FR')} {CURRENCY}
                  </span>
                )}
              </div>
            </div>

            {/* ─── Sélection Couleur ─── */}
            {hasColors && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-text-primary mb-2.5">
                  Sélectionner la Couleur <span className="text-[#bd9a5f]">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => { setSelectedColor(color); setErrors(prev => ({ ...prev, color: undefined })); }}
                      className={`px-4 py-2.5 text-xs font-semibold tracking-wide uppercase rounded-lg border transition-all duration-300 ${
                        selectedColor === color
                          ? 'bg-primary text-text-inverse border-primary shadow-md shadow-primary/10'
                          : 'bg-surface border-border text-text-secondary hover:border-[#bd9a5f]/40 hover:bg-surface-tertiary'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
                {errors.color && <p className="text-promo text-xs mt-1.5 font-medium">{errors.color}</p>}
              </div>
            )}

            {/* ─── Sélection Taille ─── */}
            {hasSizes && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-text-primary mb-2.5">
                  Sélectionner la Taille <span className="text-[#bd9a5f]">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => { setSelectedSize(size); setErrors(prev => ({ ...prev, size: undefined })); }}
                      className={`min-w-[48px] px-3.5 py-2.5 text-xs font-semibold uppercase rounded-lg border transition-all duration-300 text-center ${
                        selectedSize === size
                          ? 'bg-primary text-text-inverse border-primary shadow-md shadow-primary/10'
                          : 'bg-surface border-border text-text-secondary hover:border-[#bd9a5f]/40 hover:bg-surface-tertiary'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {errors.size && <p className="text-promo text-xs mt-1.5 font-medium">{errors.size}</p>}
              </div>
            )}

            {/* ─── Quantité ─── */}
            <div className="bg-surface-tertiary/60 p-4 rounded-xl border border-border/40">
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-primary mb-2.5">Quantité souhaitée</label>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-1.5 bg-white rounded-lg p-1 border border-border">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-surface-tertiary transition-colors text-lg font-light text-text-secondary"
                    aria-label="Diminuer la quantité"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-text-primary">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-surface-tertiary transition-colors text-lg font-light text-text-secondary"
                    aria-label="Augmenter la quantité"
                  >
                    +
                  </button>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] text-text-muted uppercase tracking-wider">Total Commande</span>
                  <span className="text-lg font-extrabold text-primary">{totalPrice.toLocaleString('fr-FR')} {CURRENCY}</span>
                </div>
              </div>
            </div>

            {/* ─── Séparateur ─── */}
            <hr className="border-border" />

            {/* ─── Formulaire Client ─── */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary flex items-center gap-2">
                <svg className="w-4 h-4 text-[#bd9a5f]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Coordonnées de Livraison
              </h4>

              {/* Nom & Prénom */}
              <div>
                <input
                  type="text"
                  placeholder="Nom & Prénom *"
                  value={clientName}
                  onChange={(e) => { setClientName(e.target.value); setErrors(prev => ({ ...prev, name: undefined })); }}
                  className={`w-full px-4 py-3 rounded-lg border text-sm transition-all duration-300
                             bg-surface text-text-primary placeholder:text-text-muted
                             focus:outline-none focus:ring-2 focus:ring-[#bd9a5f]/20 focus:border-[#bd9a5f]
                             ${errors.name ? 'border-promo ring-1 ring-promo/20' : 'border-border'}`}
                />
                {errors.name && <p className="text-promo text-xs mt-1.5 font-medium">{errors.name}</p>}
              </div>

              {/* Téléphone */}
              <div>
                <input
                  type="tel"
                  placeholder="Numéro de téléphone * (ex: 0555123456)"
                  value={clientPhone}
                  onChange={(e) => { setClientPhone(e.target.value); setErrors(prev => ({ ...prev, phone: undefined })); }}
                  className={`w-full px-4 py-3 rounded-lg border text-sm transition-all duration-300
                             bg-surface text-text-primary placeholder:text-text-muted
                             focus:outline-none focus:ring-2 focus:ring-[#bd9a5f]/20 focus:border-[#bd9a5f]
                             ${errors.phone ? 'border-promo ring-1 ring-promo/20' : 'border-border'}`}
                />
                {errors.phone && <p className="text-promo text-xs mt-1.5 font-medium">{errors.phone}</p>}
              </div>
            </div>

            {/* ─── Livraison ─── */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary flex items-center gap-2">
                <svg className="w-4 h-4 text-[#bd9a5f]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Adresse & Mode de Livraison
              </h4>

              {/* Wilaya */}
              <div>
                <select
                  value={selectedWilaya}
                  onChange={(e) => { setSelectedWilaya(e.target.value); setErrors(prev => ({ ...prev, wilaya: undefined })); }}
                  className={`w-full px-4 py-3 rounded-lg border text-sm transition-all duration-300
                             bg-surface text-text-primary appearance-none cursor-pointer
                             focus:outline-none focus:ring-2 focus:ring-[#bd9a5f]/20 focus:border-[#bd9a5f]
                             ${errors.wilaya ? 'border-promo ring-1 ring-promo/20' : 'border-border'}
                             ${!selectedWilaya ? 'text-text-muted' : ''}`}
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%236b7280' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 16px center',
                  }}
                >
                  <option value="">Sélectionner une wilaya *</option>
                  {wilayasData.map((w) => (
                    <option key={w.id} value={w.name}>
                      {w.id < 10 ? `0${w.id}` : w.id} - {w.name}
                    </option>
                  ))}
                </select>
                {errors.wilaya && <p className="text-promo text-xs mt-1.5 font-medium">{errors.wilaya}</p>}
              </div>

              {/* Commune */}
              <div>
                <select
                  value={selectedCommune}
                  onChange={(e) => { setSelectedCommune(e.target.value); setErrors(prev => ({ ...prev, commune: undefined })); }}
                  disabled={!selectedWilaya}
                  className={`w-full px-4 py-3 rounded-lg border text-sm transition-all duration-300
                             bg-surface text-text-primary appearance-none cursor-pointer
                             focus:outline-none focus:ring-2 focus:ring-[#bd9a5f]/20 focus:border-[#bd9a5f]
                             disabled:opacity-50 disabled:cursor-not-allowed
                             ${errors.commune ? 'border-promo ring-1 ring-promo/20' : 'border-border'}
                             ${!selectedCommune ? 'text-text-muted' : ''}`}
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%236b7280' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 16px center',
                  }}
                >
                  <option value="">Sélectionner une commune *</option>
                  {communes.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                {errors.commune && <p className="text-promo text-xs mt-1.5 font-medium">{errors.commune}</p>}
              </div>

              {/* Type de livraison */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryType('domicile')}
                  className={`flex-1 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-lg border transition-all duration-300 text-center ${
                    deliveryType === 'domicile'
                      ? 'bg-primary text-text-inverse border-primary shadow-md'
                      : 'bg-surface border-border text-text-secondary hover:border-[#bd9a5f]/40 hover:bg-surface-tertiary'
                  }`}
                >
                  🏠 À domicile
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryType('stopdesk')}
                  className={`flex-1 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-lg border transition-all duration-300 text-center ${
                    deliveryType === 'stopdesk'
                      ? 'bg-primary text-text-inverse border-primary shadow-md'
                      : 'bg-surface border-border text-text-secondary hover:border-[#bd9a5f]/40 hover:bg-surface-tertiary'
                  }`}
                >
                  📦 Point relais
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bouton de confirmation (fixe en bas) ── */}
        <div className="shrink-0 border-t border-border bg-surface px-4 py-3">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full py-3 bg-accent hover:bg-accent-hover text-white text-sm font-semibold 
                       rounded-lg transition-all duration-200 active:scale-[0.98]
                       focus:outline-none focus:ring-2 focus:ring-accent/30
                       disabled:opacity-60 disabled:cursor-not-allowed
                       flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Confirmer ma commande ({totalPrice.toLocaleString('fr-FR')} {CURRENCY})
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
