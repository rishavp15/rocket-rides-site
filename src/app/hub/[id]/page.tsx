'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import OperationsWorkspace from '@/components/OperationsWorkspace';
import RoleLoginCard from '@/components/RoleLoginCard';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import type { Stand } from '@/types/fleet';

function HubOperationsInner() {
  const params = useParams();
  const id = String(params.id);
  const { user, loading } = useAuth();
  const [stand, setStand] = useState<Stand | null>(null);

  useEffect(() => {
    if (user) {
      apiFetch<Stand>(`/stands/${id}/`).then(setStand).catch(() => setStand(null));
    }
  }, [id, user]);

  if (!loading && !user) {
    return (
      <RoleLoginCard
        title="Hub Operations Sign In"
        subtitle={`Sign in to access Hub #${id} Operations Portal.`}
        badge={`Hub #${id}`}
      />
    );
  }

  return (
    <OperationsWorkspace
      lockedHubId={id}
      hubTitle={stand?.name || `Hub #${id}`}
      hubCity={stand?.city}
    />
  );
}

export default function HubDynamicPortalPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading hub operations...</div>}>
      <HubOperationsInner />
    </Suspense>
  );
}
