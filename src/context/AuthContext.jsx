import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * ============================================================
 * AUTH CONTEXT — Gestion de l'authentification admin
 * ============================================================
 * Vérifie les identifiants via les variables d'environnement.
 * Persiste la session avec un token temporaire dans localStorage.
 * ============================================================
 */

const AuthContext = createContext(null);

// Token de session (hash simple basé sur les credentials + timestamp du jour)
function generateToken(user) {
  const day = new Date().toISOString().split('T')[0];
  return btoa(`${user}:${day}:admin-session`);
}

function validateToken(token) {
  try {
    const decoded = atob(token);
    const day = new Date().toISOString().split('T')[0];
    return decoded.includes(day) && decoded.includes('admin-session');
  } catch {
    return false;
  }
}

export function AuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Vérifier le token au montage
  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token && validateToken(token)) {
      setIsAdmin(true);
    } else {
      localStorage.removeItem('admin_token');
    }
    setIsLoading(false);
  }, []);

  // Connexion
  const login = (username, password) => {
    const validUser = import.meta.env.VITE_ADMIN_USER;
    const validPass = import.meta.env.VITE_ADMIN_PASS;

    if (username === validUser && password === validPass) {
      const token = generateToken(username);
      localStorage.setItem('admin_token', token);
      setIsAdmin(true);
      return { success: true };
    }
    return { success: false, error: 'Identifiants incorrects' };
  };

  // Déconnexion
  const logout = () => {
    localStorage.removeItem('admin_token');
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ isAdmin, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
}
