'use client';

// Play page.
// Supports ?challengeId=<id> for challenge mode.
// Wrapped in Suspense because useSearchParams forces a dynamic route.
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import GameBoard from '@/components/GameBoard';

export default function PlayPage() {
  return (
    <Suspense fallback={<PlaySkeleton />}>
      <PlayInner />
    </Suspense>
  );
}

function PlaySkeleton() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="h-8 bg-surface border border-border rounded mb-6 animate-pulse" />
      <div className="h-72 bg-surface border border-border rounded-2xl animate-pulse" />
    </div>
  );
}

function PlayInner() {
  const params = useSearchParams();
  const challengeId = params.get('challengeId');
  return <GameBoard challengeId={challengeId ? Number(challengeId) : null} />;
}