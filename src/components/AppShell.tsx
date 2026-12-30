'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  Bike,
  Wrench,
  Users,
  Wallet,
  UserCog,
  Megaphone,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Zap,
  Search,
  MapPin,
  FileText,
  Navigation,
  Gift,
  ClipboardCheck,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface NavItem {
  label: string;
  href: string;
  group: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', group: 'Overview', icon: <LayoutDashboard size={15} /> },
  { label: 'Operations Hub', href: '/operations', group: 'Overview', icon: <Briefcase size={15} /> },
  { label: 'Hubs & Stands', href: '/hubs', group: 'Operation', icon: <MapPin size={15} /> },
  { label: 'EV Fleet', href: '/fleet', group: 'Operation', icon: <Bike size={15} /> },
  { label: 'Live GPS Map', href: '/location', group: 'Operation', icon: <Navigation size={15} /> },
  { label: 'Active Rentals', href: '/rentals', group: 'Operation', icon: <FileText size={15} /> },
  { label: 'Returns & PDA', href: '/returns', group: 'Operation', icon: <ClipboardCheck size={15} /> },
  { label: 'Service & Repairs', href: '/services', group: 'Operation', icon: <Wrench size={15} /> },
  { label: 'Riders & KYC', href: '/riders', group: 'Operation', icon: <Users size={15} /> },
  { label: 'Finance & Dues', href: '/finance', group: 'Finance', icon: <Wallet size={15} /> },
  { label: 'Promotions', href: '/promotions', group: 'Finance', icon: <Gift size={15} /> },
  { label: 'Staff & Roles', href: '/staff', group: 'System', icon: <UserCog size={15} /> },
  { label: 'Announcements', href: '/broadcast', group: 'System', icon: <Megaphone size={15} /> },
  { label: 'Mobile App', href: '/app-builder', group: 'System', icon: <Smartphone size={15} /> },
  { label: 'Settings', href: '/settings', group: 'System', icon: <Settings size={15} /> },
];

const GROUPS = [
  { id: 'Overview', label: 'Overview', icon: <LayoutDashboard size={17} /> },
  { id: 'Operation', label: 'Operation', icon: <Briefcase size={17} /> },
  { id: 'Finance', label: 'Finance', icon: <Wallet size={17} /> },
  { id: 'System', label: 'System', icon: <Settings size={17} /> },
];

export default function AppShell({ children, noPadding = false }: { children: React.ReactNode; noPadding?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((p) => !p);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#f4f6f8] text-sm font-semibold text-slate-600">
        Loading Rocket Rides...
      </div>
    );
  }

  const activeItem = NAV_ITEMS.find((i) => pathname.startsWith(i.href));
  const currentTitle = activeItem?.label || 'Rocket Rides Admin';

  const cmdMatches = NAV_ITEMS.filter((i) => i.label.toLowerCase().includes(cmdQuery.toLowerCase()));

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f4f6f8] text-slate-900">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-slate-900 text-white transition-all duration-200 lg:static ${
          collapsed ? 'w-[76px]' : 'w-[264px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Mobile Close */}
        <div className="flex justify-end p-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="border border-slate-700 bg-slate-800 p-1.5 text-white"
          >
            <X size={16} />
          </button>
        </div>

        {/* Grouped Navigation (All Expanded by Default) */}
        <nav className="flex-1 overflow-y-auto py-4 [scrollbar-width:thin] [scrollbar-color:#334155_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb:hover]:bg-slate-600">
          {GROUPS.map((group) => {
            const items = NAV_ITEMS.filter((i) => i.group === group.id);
            const hasActive = items.some((i) => pathname.startsWith(i.href));
            return (
              <div key={group.id} className={hasActive && !collapsed ? 'bg-slate-800 py-1.5' : 'py-1.5'}>
                <div
                  className={`flex items-center ${collapsed ? 'justify-center px-0' : 'gap-3 px-5'} py-2.5 text-[14px] font-semibold ${
                    hasActive ? 'text-white' : 'text-slate-300'
                  }`}
                >
                  <span className={hasActive ? 'text-emerald-400' : 'text-slate-400'}>{group.icon}</span>
                  {!collapsed && <span>{group.label}</span>}
                </div>

                {!collapsed && (
                  <div className="flex flex-col gap-0.5">
                    {items.map((item) => {
                      const active = pathname.startsWith(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-2.5 py-1.5 pl-9 pr-4 text-[13.5px] transition-colors ${
                            active ? 'font-semibold text-white' : 'font-normal text-slate-400 hover:text-white'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-transparent'}`} />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom Brand + Collapse Toggle */}
        <div className="relative flex items-center gap-3 border-t border-slate-800 px-4 py-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-emerald-500 text-white">
            <Zap size={17} />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-[15px] font-extrabold leading-tight tracking-tight text-white">
                Rocket <span className="text-emerald-400">Rides</span>
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Admin Suite
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((p) => !p)}
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            className="absolute right-0 bottom-5 hidden h-7 w-7 items-center justify-center border border-r-0 border-slate-700 bg-slate-900 text-slate-300 hover:text-white lg:inline-flex"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-[#f4f6f8]">
        {/* Mobile Topbar */}
        <header className="flex h-13 shrink-0 items-center justify-between bg-slate-900 px-4 text-white lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="border border-slate-700 bg-slate-800 p-1.5 text-white"
          >
            <Menu size={18} />
          </button>
          <span className="text-sm font-bold">{currentTitle}</span>
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="border border-slate-700 bg-slate-800 p-1.5 text-slate-300"
          >
            <Search size={16} />
          </button>
        </header>

        {/* Scrollable Topbar on Desktop */}
        {!noPadding && (
          <div className="hidden items-center justify-between px-8 pt-4 pb-2 lg:flex">
            <span className="text-[18px] font-bold text-slate-900">{currentTitle}</span>
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex items-center gap-2 border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-medium text-slate-500 hover:border-slate-300"
            >
              <Search size={14} />
              <span>Quick jump...</span>
              <kbd className="border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">
                Ctrl K
              </kbd>
            </button>
          </div>
        )}

        <main className={noPadding ? 'flex-1' : 'flex-1 px-4 py-4 lg:px-8 lg:py-5'}>{children}</main>
      </div>

      {/* Command Palette */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 pt-24 p-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-md border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
              <Search size={16} className="text-slate-400" />
              <input
                autoFocus
                type="text"
                placeholder="Jump to page..."
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                className="w-full text-sm text-slate-900 outline-none"
              />
            </div>
            <div className="max-h-72 overflow-y-auto py-1">
              {cmdMatches.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    router.push(item.href);
                    setCmdOpen(false);
                    setCmdQuery('');
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <span className="text-emerald-600">{item.icon}</span>
                  <span>{item.label}</span>
                  <span className="ml-auto text-[11px] text-slate-400">{item.group}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
