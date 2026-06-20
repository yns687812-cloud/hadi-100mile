/**
 * ============================================================
 * STORAGE SERVICE — JSONBin.io + Cloudinary
 * ============================================================
 * Gère la persistence des produits sur JSONBin.io et
 * l'upload d'images sur Cloudinary.
 * ============================================================
 */

const JSONBIN_BASE = 'https://api.jsonbin.io/v3/b';
const BIN_ID = import.meta.env.VITE_JSONBIN_ID;
const API_KEY = import.meta.env.VITE_JSONBIN_API_KEY;

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

// ─── JSONBin.io ───────────────────────────────────────────

/**
 * Charge les produits depuis JSONBin.io.
 * Retourne un tableau de produits normalisé.
 */
export async function fetchProducts() {
  // Si les clés JSONBin ne sont pas configurées, charger depuis le fichier local
  if (!BIN_ID || BIN_ID === 'VOTRE_BIN_ID_ICI') {
    const res = await fetch('/data/products.json');
    const data = await res.json();
    return normalizeProducts(data);
  }

  try {
    const res = await fetch(`${JSONBIN_BASE}/${BIN_ID}/latest`, {
      headers: { 'X-Master-Key': API_KEY },
    });
    if (!res.ok) throw new Error(`JSONBin erreur: ${res.status}`);
    const data = await res.json();
    // JSONBin enveloppe dans { record: ... }
    return normalizeProducts(data.record);
  } catch (err) {
    console.warn('Fallback vers fichier local:', err.message);
    const res = await fetch('/data/products.json');
    const data = await res.json();
    return normalizeProducts(data);
  }
}

/**
 * Sauvegarde la liste de produits mise à jour sur JSONBin.io.
 */
export async function saveProducts(products) {
  if (!BIN_ID || BIN_ID === 'VOTRE_BIN_ID_ICI') {
    console.warn('⚠️ JSONBin non configuré. Sauvegarde locale uniquement (mémoire).');
    return { success: true, local: true };
  }

  const res = await fetch(`${JSONBIN_BASE}/${BIN_ID}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-Master-Key': API_KEY,
    },
    body: JSON.stringify(products),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Erreur de sauvegarde: ${res.status} — ${text}`);
  }

  return { success: true };
}

// ─── Cloudinary ───────────────────────────────────────────

/**
 * Upload une image sur Cloudinary via l'API unsigned.
 * @param {File} file — Fichier image depuis <input type="file" />
 * @returns {string} URL sécurisée de l'image hébergée
 */
export async function uploadImage(file) {
  if (!CLOUD_NAME || CLOUD_NAME === 'VOTRE_CLOUD_NAME') {
    // Mode démo : créer une URL locale temporaire
    return URL.createObjectURL(file);
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', 'boutique-products');

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );

  if (!res.ok) {
    throw new Error(`Erreur upload Cloudinary: ${res.status}`);
  }

  const data = await res.json();
  return data.secure_url;
}

// ─── Normalisation ────────────────────────────────────────

/**
 * Normalise le format des données (compatible CMS Decap et tableau direct).
 */
function normalizeProducts(data) {
  const items = Array.isArray(data) ? data : (data.items || data);
  if (!Array.isArray(items)) return [];

  return items.map(product => ({
    ...product,
    images: (product.images || []).map(img =>
      typeof img === 'string' ? img : img.image
    ),
    oldPrice: product.oldPrice || null,
    colors: product.colors || [],
    sizes: product.sizes || [],
  }));
}
