'use client';

import React, { useState } from 'react';
import { Zap, Lock, User, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function RoleLoginCard({
  title,
  subtitle,
  badge,
}: {
  title: string;
  subtitle: string;
  badge: string;
}) {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await login(username, password);
    setSubmitting(false);
    if (!res.success) {
      setError(res.error || 'Invalid credentials');
    }
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-[#f4f6f8] p-4">
      <div className="w-full max-w-md border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center bg-emerald-500 text-white">
              <Zap size={18} />
            </div>
            <div className="text-lg font-extrabold text-slate-900">
              Rocket <span className="text-emerald-600">Rides</span>
            </div>
          </div>
          <span className="bg-slate-900 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            {badge}
          </span>
        </div>

        <h1 className="mb-1 text-xl font-extrabold text-slate-900">{title}</h1>
        <p className="mb-6 text-xs text-slate-500">{subtitle}</p>

        {error && (
          <div className="mb-4 border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase text-slate-700">Username</label>
            <div className="relative">
              <User size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full border border-slate-300 py-2.5 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase text-slate-700">Password</label>
            <div className="relative">
              <Lock size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full border border-slate-300 py-2.5 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 flex w-full items-center justify-center gap-2 bg-emerald-500 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
          >
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            {!submitting && <ArrowRight size={15} />}
          </button>
        </form>
      </div>
    </div>
  );
}
