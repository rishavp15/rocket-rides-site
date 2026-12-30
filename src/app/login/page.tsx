'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, Lock, User, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [portal, setPortal] = useState<'operations' | 'dashboard'>('dashboard');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await login(username, password);
    setSubmitting(false);
    if (res.success) {
      if (res.role === 'technician') router.push('/technician');
      else if (res.role === 'manager' || res.role === 'ops_manager') router.push('/hub');
      else router.push(portal === 'operations' ? '/operations' : '/dashboard');
    } else {
      setError(res.error || 'Invalid credentials');
    }
  };

  return (
    <div className="grid min-h-screen w-screen grid-cols-1 bg-[#f4f6f8] lg:grid-cols-2">
      {/* Left Brand Showcase */}
      <div className="flex flex-col justify-between bg-slate-900 p-10 text-white lg:p-14">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center bg-emerald-500 text-white">
            <Zap size={20} />
          </div>
          <div>
            <div className="text-xl font-extrabold tracking-tight">
              Rocket <span className="text-emerald-400">Rides</span>
            </div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              EV Fleet & Operations
            </div>
          </div>
        </div>

        <div className="my-12 max-w-md">
          <div className="mb-4 inline-flex items-center gap-2 border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-semibold text-emerald-300">
            <ShieldCheck size={14} />
            Enterprise Fleet Console
          </div>
          <h1 className="mb-4 text-4xl font-extrabold leading-tight tracking-tight">
            Command your entire EV fleet in real time.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Manage vehicle allocations, rider onboarding, weekly billing ledgers, service tickets, and stand staff from one unified platform.
          </p>
        </div>

        <div className="text-xs text-slate-400">© 2026 Rocket Rides. All rights reserved.</div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="mb-1 text-2xl font-extrabold text-slate-900">Welcome back</h2>
          <p className="mb-6 text-sm text-slate-500">Sign in to access Rocket Rides Admin.</p>

          <div className="mb-5 grid grid-cols-2 gap-1 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setPortal('dashboard')}
              className={`py-2 text-xs font-bold transition-colors ${
                portal === 'dashboard' ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-600'
              }`}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => setPortal('operations')}
              className={`py-2 text-xs font-bold transition-colors ${
                portal === 'operations' ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-600'
              }`}
            >
              Operations Hub
            </button>
          </div>

          {error && (
            <div className="mb-4 border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Username
              </label>
              <div className="relative">
                <User size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full border border-slate-300 py-2.5 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-slate-300 py-2.5 pr-10 pl-9 text-sm text-slate-900 outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 bg-emerald-500 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              {!submitting && <ArrowRight size={15} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
