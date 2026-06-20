import React, { useState, useEffect } from 'react';
import { uploadImage } from '../services/storage';
import { CURRENCY } from '../config';

/**
 * ADMIN PRODUCT MODAL — Formulaire d'ajout/modification de produit
 * Champs éditables : titre, description, catégorie, prix, oldPrice,
 * images (upload Cloudinary), couleurs, tailles, isNew.
 */

const CATEGORIES = ['Vestes', 'T-Shirts', 'Chemises', 'Pantalons', 'Chaussures', 'Accessoires', 'Robes', 'Sacs'];

const emptyProduct = {
  id: Date.now(),
  title: '',
  description: '',
  category: 'Vestes',
  price: 0,
  oldPrice: null,
  images: [],
  colors: [],
  sizes: [],
  isNew: false,
};

export default function AdminProductModal({ product, onClose, onSave }) {
  const isEditing = !!product;
  const [form, setForm] = useState(isEditing ? { ...product } : { ...emptyProduct, id: Date.now() });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newColor, setNewColor] = useState('');
  const [newSize, setNewSize] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    document.body.classList.add('modal-open');
    return () => document.body.classList.remove('modal-open');
  }, []);

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  // ── Upload images ──
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = await Promise.all(files.map(f => uploadImage(f)));
      updateField('images', [...form.images, ...urls]);
    } catch (err) {
      alert('Erreur upload : ' + err.message);
    }
    setUploading(false);
    e.target.value = '';
  };

  const removeImage = (idx) => {
    updateField('images', form.images.filter((_, i) => i !== idx));
  };

  // ── Couleurs / Tailles ──
  const addColor = () => {
    if (newColor.trim() && !form.colors.includes(newColor.trim())) {
      updateField('colors', [...form.colors, newColor.trim()]);
      setNewColor('');
    }
  };
  const removeColor = (c) => updateField('colors', form.colors.filter(x => x !== c));

  const addSize = () => {
    if (newSize.trim() && !form.sizes.includes(newSize.trim())) {
      updateField('sizes', [...form.sizes, newSize.trim()]);
      setNewSize('');
    }
  };
  const removeSize = (s) => updateField('sizes', form.sizes.filter(x => x !== s));

  // ── Validation & Sauvegarde ──
  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Nom requis';
    if (!form.description.trim()) errs.description = 'Description requise';
    if (!form.price || form.price <= 0) errs.price = 'Prix invalide';
    if (form.images.length === 0) errs.images = 'Au moins une image requise';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    await onSave({
      ...form,
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
    });
    setSaving(false);
  };

  const inputClass = (field) =>
    `w-full px-3 py-2.5 bg-surface border rounded-lg text-sm text-text-primary placeholder:text-text-muted
     focus:outline-none focus:ring-2 focus:ring-[#bd9a5f]/20 focus:border-[#bd9a5f] transition-all duration-200
     ${errors[field] ? 'border-red-400 ring-1 ring-red-400/20' : 'border-border'}`;

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className="fixed inset-0 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2
                      z-50 bg-surface md:rounded-2xl md:shadow-2xl md:max-w-lg md:w-[95vw] md:max-h-[90vh]
                      flex flex-col overflow-hidden animate-slide-up md:animate-scale-in">

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface shrink-0">
          <h2 className="text-base font-semibold text-text-primary">
            {isEditing ? '✏️ Modifier le produit' : '➕ Nouveau produit'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-tertiary transition-colors">
            <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable form */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="px-4 py-4 space-y-4">

            {/* Titre */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-primary mb-1.5">Nom du produit *</label>
              <input type="text" value={form.title} onChange={(e) => updateField('title', e.target.value)} placeholder="Ex: Veste en Cuir Premium" className={inputClass('title')} />
              {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-primary mb-1.5">Description *</label>
              <textarea value={form.description} onChange={(e) => updateField('description', e.target.value)} rows={3} placeholder="Description détaillée du produit..." className={inputClass('description')} />
              {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description}</p>}
            </div>

            {/* Catégorie */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-primary mb-1.5">Catégorie *</label>
              <select value={form.category} onChange={(e) => updateField('category', e.target.value)} className={inputClass('category')}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Prix */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-text-primary mb-1.5">Prix ({CURRENCY}) *</label>
                <input type="number" min="0" value={form.price} onChange={(e) => updateField('price', e.target.value)} className={inputClass('price')} />
                {errors.price && <p className="text-red-400 text-xs mt-1">{errors.price}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-text-primary mb-1.5">Ancien prix</label>
                <input type="number" min="0" value={form.oldPrice || ''} onChange={(e) => updateField('oldPrice', e.target.value || null)} placeholder="Optionnel" className={inputClass()} />
              </div>
            </div>

            {/* Images */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-primary mb-1.5">Images * {uploading && <span className="text-[#bd9a5f] animate-pulse">Upload en cours...</span>}</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {form.images.map((img, idx) => (
                  <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-border group">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => removeImage(idx)} className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                ))}
                <label className="w-20 h-20 rounded-lg border-2 border-dashed border-border hover:border-[#bd9a5f] transition-colors flex flex-col items-center justify-center cursor-pointer text-text-muted hover:text-[#bd9a5f]">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" /></svg>
                  <span className="text-[9px] mt-0.5">Ajouter</span>
                  <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              {errors.images && <p className="text-red-400 text-xs">{errors.images}</p>}
            </div>

            {/* Couleurs */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-primary mb-1.5">Couleurs</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {form.colors.map(c => (
                  <span key={c} className="inline-flex items-center gap-1 px-2.5 py-1 bg-surface-tertiary rounded-full text-xs font-medium text-text-secondary">
                    {c}
                    <button onClick={() => removeColor(c)} className="text-text-muted hover:text-red-400 transition-colors">×</button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" value={newColor} onChange={(e) => setNewColor(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())} placeholder="Ex: Rouge" className="flex-1 px-3 py-2 bg-surface border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#bd9a5f]/20 focus:border-[#bd9a5f]" />
                <button type="button" onClick={addColor} className="px-3 py-2 bg-[#bd9a5f] text-white text-xs font-semibold rounded-lg hover:bg-[#a8884f] transition-colors">+</button>
              </div>
            </div>

            {/* Tailles */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-primary mb-1.5">Tailles</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {form.sizes.map(s => (
                  <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 bg-surface-tertiary rounded-full text-xs font-medium text-text-secondary">
                    {s}
                    <button onClick={() => removeSize(s)} className="text-text-muted hover:text-red-400 transition-colors">×</button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" value={newSize} onChange={(e) => setNewSize(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSize())} placeholder="Ex: M, L, XL" className="flex-1 px-3 py-2 bg-surface border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#bd9a5f]/20 focus:border-[#bd9a5f]" />
                <button type="button" onClick={addSize} className="px-3 py-2 bg-[#bd9a5f] text-white text-xs font-semibold rounded-lg hover:bg-[#a8884f] transition-colors">+</button>
              </div>
            </div>

            {/* isNew */}
            <label className="flex items-center gap-3 cursor-pointer py-2">
              <input type="checkbox" checked={form.isNew} onChange={(e) => updateField('isNew', e.target.checked)}
                className="w-5 h-5 rounded border-border text-[#bd9a5f] focus:ring-[#bd9a5f]/30" />
              <span className="text-sm font-medium text-text-primary">Afficher le badge « Nouveau »</span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-border bg-surface px-4 py-3 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 border border-border text-text-secondary text-sm font-semibold rounded-lg hover:bg-surface-tertiary transition-colors">
            Annuler
          </button>
          <button onClick={handleSave} disabled={saving || uploading}
            className="flex-1 py-2.5 bg-[#bd9a5f] text-white text-sm font-semibold rounded-lg hover:bg-[#a8884f] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            {saving ? (
              <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg> Sauvegarde...</>
            ) : (isEditing ? 'Enregistrer' : 'Ajouter le produit')}
          </button>
        </div>
      </div>
    </>
  );
}
