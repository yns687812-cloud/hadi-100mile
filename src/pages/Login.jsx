import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { STORE_NAME } from '../config';

/**
 * LOGIN — Page de connexion admin (route masquée /login)
 * Vérifie les identifiants via VITE_ADMIN_USER / VITE_ADMIN_PASS.
 */
export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const result = login(username, password);
    if (result.success) {
      navigate('/', { replace: true });
    } else {
      setError(result.error);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0c0e] flex items-center justify-center px-4">
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#bd9a5f]/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-white/3 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[#bd9a5f]/10 border border-[#bd9a5f]/20 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-[#bd9a5f]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-xl font-serif font-semibold text-white tracking-wider">{STORE_NAME}</h1>
          <p className="text-sm text-[#9a9a9f] mt-1">Espace d'administration</p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="bg-[#18181b] border border-[#2c2c30] rounded-2xl p-6 space-y-5 shadow-2xl">
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm animate-fade-in">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9a9a9f] mb-2">Identifiant</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Votre identifiant" required autoComplete="username"
              className="w-full px-4 py-3 bg-[#0f0f11] border border-[#2c2c30] rounded-xl text-sm text-white placeholder:text-[#63636c] focus:outline-none focus:ring-2 focus:ring-[#bd9a5f]/30 focus:border-[#bd9a5f] transition-all duration-200" />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9a9a9f] mb-2">Mot de passe</label>
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Votre mot de passe" required autoComplete="current-password"
                className="w-full px-4 pr-11 py-3 bg-[#0f0f11] border border-[#2c2c30] rounded-xl text-sm text-white placeholder:text-[#63636c] focus:outline-none focus:ring-2 focus:ring-[#bd9a5f]/30 focus:border-[#bd9a5f] transition-all duration-200" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#63636c] hover:text-[#9a9a9f] transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={showPass ? "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M3 3l18 18" : "M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"} />
                </svg>
              </button>
            </div>
          </div>

          <button type="submit" disabled={isLoading}
            className="w-full py-3 bg-[#bd9a5f] hover:bg-[#a8884f] text-white text-sm font-semibold uppercase tracking-wider rounded-xl transition-all duration-300 shadow-lg shadow-[#bd9a5f]/20 active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            {isLoading ? (
              <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg> Connexion...</>
            ) : 'Se connecter'}
          </button>
        </form>

        <p className="text-center text-[10px] text-[#63636c] mt-6 tracking-wide uppercase">Accès réservé aux administrateurs</p>
      </div>
    </div>
  );
}
