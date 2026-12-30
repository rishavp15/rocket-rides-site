'use client';

import React, { useState, useEffect } from 'react';

const ADMIN_USER = 'rocketrides';
const ADMIN_PASS = 'rishav';

export default function AdminPortalPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      if (sessionStorage.getItem('rr_admin_unlocked') === '1') {
        setUnlocked(true);
      }
    } catch {}
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === ADMIN_USER && password === ADMIN_PASS) {
      setError('');
      setUnlocked(true);
      try {
        sessionStorage.setItem('rr_admin_unlocked', '1');
      } catch {}
    } else {
      setError('Invalid username or password.');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setUsername('');
    setPassword('');
    try {
      sessionStorage.removeItem('rr_admin_unlocked');
    } catch {}
  };

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-1 text-xs font-bold uppercase tracking-wider text-blue-600">
            Rocket Rides
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">Admin Panel Login</h1>
          <p className="mt-1 text-xs text-slate-500">
            Enter your admin credentials to access the operations panel.
          </p>

          {error && (
            <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
          >
            Unlock Admin Panel
          </button>
        </form>
      </div>
    );
  }

  const adminPanelUrl = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3001/dashboard';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-extrabold text-slate-900">Rocket Rides Admin</span>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
            Unlocked
          </span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={adminPanelUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Open Fullscreen ↗
          </a>
          <button
            type="button"
            onClick={handleLock}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            Lock
          </button>
        </div>
      </header>
      <iframe
        src={adminPanelUrl}
        title="Rocket Rides Admin Panel"
        className="w-full flex-1 border-0"
      />
    </div>
  );
}
