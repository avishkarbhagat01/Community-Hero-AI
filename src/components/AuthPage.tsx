/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Mail, Lock, User, Shield, ArrowRight, CornerDownLeft, CircleAlert, Sparkles, Loader2 } from 'lucide-react';
import { UserRole } from '../types';

interface AuthPageProps {
  initialMode: 'login' | 'signup';
  onAuthSuccess: (user: any) => void;
  setActiveTab: (tab: string) => void;
}

export default function AuthPage({
  initialMode,
  onAuthSuccess,
  setActiveTab
}: AuthPageProps) {
  const [mode, setMode] = React.useState<'login' | 'signup' | 'forgot'>(initialMode);
  
  // Form State
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [fullName, setFullName] = React.useState('');
  const [role, setRole] = React.useState<UserRole>('Citizen');
  
  const [errorMsg, setErrorMsg] = React.useState('');
  const [infoMsg, setInfoMsg] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  // Auto Prefill Quick Demo Users for easy evaluation
  const prefillUser = (emailVal: string, passVal: string) => {
    setEmail(emailVal);
    setPassword(passVal);
    setErrorMsg('');
    setInfoMsg(`Demo credentials loaded: ${emailVal}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    if (mode === 'forgot') {
      // Forgot Password Simulated Flow
      setTimeout(() => {
        setLoading(false);
        setInfoMsg(`A recovery password handshake was transmitted to ${email}. Check mailbox folders.`);
      }, 1000);
      return;
    }

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login' 
        ? { email, password } 
        : { email, password, fullName, role };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication transmission failure');
      }

      if (data.status === 'ok') {
        onAuthSuccess(data.user);
        setActiveTab('dashboard');
      }
    } catch (err: any) {
      console.error('Auth handler threw error:', err);
      setErrorMsg(err.message || 'Server connection issue. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto my-8 max-w-md px-4 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white text-slate-900 p-6 sm:p-8 shadow-xl">
        
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 p-0.5 shadow-sm">
            <div className="flex h-full w-full items-center justify-center rounded-[8px] bg-white font-bold text-blue-600 text-base">
              CH
            </div>
          </div>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-700 to-emerald-600 bg-clip-text text-transparent">
            {mode === 'login' && 'Hero Portal Log-In'}
            {mode === 'signup' && 'Register Hero Identifier'}
            {mode === 'forgot' && 'Reset Safe Credentials'}
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 font-sans">
            {mode === 'login' && 'Access hyperlocal databases & complete verifications.'}
            {mode === 'signup' && 'Begin logging hazards & earn contribution ranking badges.'}
            {mode === 'forgot' && 'Re-secure your central neighborhood authorization profiles.'}
          </p>
        </div>

        {/* Warning & Info Displays */}
        {errorMsg && (
          <div id="auth-error-banner" className="mb-4 flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-755 font-medium">
            <CircleAlert className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
            <div>
              <span className="font-bold">Execution Hold: </span>
              {errorMsg}
            </div>
          </div>
        )}

        {infoMsg && (
          <div id="auth-info-banner" className="mb-4 flex items-start gap-2.5 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 font-medium">
            <Sparkles className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
            <div>
              <span className="font-bold">System Status: </span>
              {infoMsg}
            </div>
          </div>
        )}

        {/* Auth form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {mode === 'signup' && (
            <>
              {/* Full Name */}
              <div>
                <label className="block text-xs font-mono text-slate-500 uppercase tracking-widest mb-1.5 font-bold">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <User className="h-4 w-4" />
                  </span>
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Chief Alex Mercer"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                  />
                </div>
              </div>

              {/* Citizen / Mod / Admin Role Selection */}
              <div>
                <label className="block text-xs font-mono text-slate-500 uppercase tracking-widest mb-1.5 font-bold">Desired Platform Role</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Shield className="h-4 w-4" />
                  </span>
                  <select
                    id="reg-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-semibold text-blue-600 focus:border-blue-500 focus:bg-white focus:outline-none"
                  >
                    <option value="Citizen">Citizen (Earn points, upvote and verify reports)</option>
                    <option value="Moderator">Moderator (Acknowledge and merge duplicate reports)</option>
                    <option value="Administrator">Administrator (Manage and update core issue states)</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Email Inputs */}
          <div>
            <label className="block text-xs font-mono text-slate-500 uppercase tracking-widest mb-1.5 font-bold">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Mail className="h-4 w-4" />
              </span>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="citizen@communityhero.org"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500/50"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            /* Password Input */
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-[10px] text-blue-600 hover:underline font-mono font-bold"
                  >
                    Forgot lock?
                  </button>
                )}
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                />
              </div>
            </div>
          )}

          {/* Submit Action */}
          <button
            id="auth-submit"
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 py-3 text-white text-xs font-bold shadow-md hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin text-white" />
            ) : (
              <>
                {mode === 'login' && 'Verify and Enter Portal'}
                {mode === 'signup' && 'Instantiate Identity Hero'}
                {mode === 'forgot' && 'Transmit Recovery Token'}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Account Quick Buttons for high speed evaluators */}
        {mode === 'login' && (
          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-2.5 font-bold">
              💡 Fast Demo Profiles (One-Click)
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                id="prefill-btn-admin"
                type="button"
                onClick={() => prefillUser('admin@communityhero.gov', 'admin')}
                className="rounded-lg bg-slate-50 border border-slate-200 py-1.5 text-[10px] font-bold text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
              >
                Admin
              </button>
              <button
                id="prefill-btn-mod"
                type="button"
                onClick={() => prefillUser('mod@communityhero.gov', 'mod')}
                className="rounded-lg bg-slate-50 border border-slate-200 py-1.5 text-[10px] font-bold text-teal-600 hover:bg-teal-50 hover:text-teal-700 transition-colors"
              >
                Moderator
              </button>
              <button
                id="prefill-btn-citizen"
                type="button"
                onClick={() => prefillUser('citizen@communityhero.org', 'citizen')}
                className="rounded-lg bg-slate-50 border border-slate-200 py-1.5 text-[10px] font-bold text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
              >
                Citizen
              </button>
            </div>
          </div>
        )}

        {/* Footer toggles */}
        <div className="mt-6 text-center text-xs border-t border-slate-100 pt-4">
          {mode === 'login' && (
            <p className="text-slate-500">
              New to Hero Net?{' '}
              <button
                id="switch-to-signup"
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="text-blue-600 font-bold hover:underline"
              >
                Join & Earn Badges
              </button>
            </p>
          )}

          {mode === 'signup' && (
            <p className="text-slate-500">
              Already credentials set?{' '}
              <button
                id="switch-to-login"
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="text-blue-600 font-bold hover:underline"
              >
                Log In Portal
              </button>
            </p>
          )}

          {mode === 'forgot' && (
            <button
              id="switch-forgot-back"
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className="flex items-center gap-1 text-[10px] text-slate-500 font-mono text-center mx-auto hover:text-slate-800"
            >
              <CornerDownLeft className="h-3 w-3" /> Back to Hero Portal Log-In
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
