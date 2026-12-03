'use client';

// Challenges page.
// Theme: Interoperability — every list/action is a REST call through lib/api.
// Theme: Event-Driven — user clicks trigger async requests that update state.
//
// Live updates: polls /api/challenges every 5s while the tab is visible,
// so a player sees the other side's accept/submit without manually refreshing.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { challengeApi } from '@/lib/api';
import ChallengeCard from '@/components/ChallengeCard';
import CreateChallengeForm from '@/components/CreateChallengeForm';

const POLL_INTERVAL_MS = 5000;

export default function ChallengesPage() {
  const { user, loading: authLoading } = useAuth();
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const pollRef = useRef(null);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const { challenges } = await challengeApi.list();
      setChallenges(challenges);
      setError(null);
    } catch (err) {
      if (!silent) setError(err.message || 'Failed to load challenges');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Initial load + poll while the tab is visible
  useEffect(() => {
    if (authLoading || !user) {
      setLoading(false);
      return;
    }
    load();

    const start = () => {
      if (pollRef.current) return;
      pollRef.current = setInterval(() => {
        if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
          load({ silent: true });
        }
      }, POLL_INTERVAL_MS);
    };
    const stop = () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };

    start();
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        load({ silent: true });
        start();
      } else {
        stop();
      }
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [authLoading, user, load]);

  const runAction = async (id, fn) => {
    setBusyId(id);
    try {
      const { challenge } = await fn();
      setChallenges((prev) =>
        prev.map((c) => (c.id === challenge.id ? challenge : c))
      );
    } catch (err) {
      alert(err.message || 'Action failed');
    } finally {
      setBusyId(null);
    }
  };

  const onCreate = async (username) => {
    await challengeApi.create(username);
    await load();
  };

  const onAccept  = (id) => runAction(id, () => challengeApi.accept(id));
  const onDecline = (id) => runAction(id, () => challengeApi.decline(id));
  const onPlay    = (challenge) => {
    // Navigate to /play with the challengeId in the query string
    window.location.href = `/play?challengeId=${challenge.id}`;
  };

  // Partition into sections
  const sections = useMemo(() => {
    if (!user) return { inbox: [], active: [], history: [] };
    const inbox = [], active = [], history = [];

    for (const c of challenges) {
      if (c.status === 'PENDING' && c.opponent.id === user.id) {
        inbox.push(c);
      } else if (c.status === 'PENDING' && c.challenger.id === user.id) {
        active.push(c); // waiting for opponent to accept
      } else if (c.status === 'ACCEPTED') {
        active.push(c);
      } else if (c.status === 'COMPLETED' || c.status === 'DECLINED') {
        history.push(c);
      }
    }
    return { inbox, active, history };
  }, [challenges, user]);

  // Render
  if (authLoading) return <Centered>…</Centered>;
  if (!user) {
    return (
      <Centered>
        <p className="text-muted mb-4">You need to be logged in to use challenges.</p>
        <Link
          href="/login?redirect=%2Fchallenges"
          className="inline-block px-5 py-2.5 rounded-lg bg-banana text-black font-semibold hover:bg-banana-dark"
        >
          Log in
        </Link>
      </Centered>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <header>
        <h1 className="text-3xl font-bold">⚔️ Challenges</h1>   
      </header>

      <CreateChallengeForm onCreate={onCreate} />

      {loading && <p className="text-muted text-sm">Loading…</p>}
      {error && (
        <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-3">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <Section
            title="Inbox"
            empty="No incoming challenges."
            items={sections.inbox}
            render={(c) => (
              <ChallengeCard
                key={c.id}
                challenge={c}
                currentUserId={user.id}
                onAccept={onAccept}
                onDecline={onDecline}
                busy={busyId === c.id}
              />
            )}
          />
          <Section
            title="Active"
            empty="No active challenges."
            items={sections.active}
            render={(c) => (
              <ChallengeCard
                key={c.id}
                challenge={c}
                currentUserId={user.id}
                onAccept={onAccept}
                onDecline={onDecline}
                onPlay={onPlay}
                busy={busyId === c.id}
              />
            )}
          />
          <Section
            title="History"
            empty="No completed or declined challenges yet."
            items={sections.history}
            render={(c) => (
              <ChallengeCard
                key={c.id}
                challenge={c}
                currentUserId={user.id}
                busy={busyId === c.id}
              />
            )}
          />
        </>
      )}
    </div>
  );
}

function Section({ title, items, render, empty }) {
  return (
    <section>
      <h2 className="text-lg font-semibold mb-3">
        {title}{' '}
        <span className="text-sm text-muted font-normal">({items.length})</span>
      </h2>
      {items.length === 0 ? (
        <p className="text-muted text-sm bg-surface border border-border rounded-xl p-4">{empty}</p>
      ) : (
        <div className="space-y-3">{items.map(render)}</div>
      )}
    </section>
  );
}

function Centered({ children }) {
  return <div className="max-w-md mx-auto px-4 py-20 text-center">{children}</div>;
}