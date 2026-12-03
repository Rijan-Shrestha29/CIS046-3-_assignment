'use client';

// A single challenge row.
// Shows the opponent, status pill, and the contextual action buttons:
//   - PENDING + I'm the opponent   → Accept / Decline
//   - ACCEPTED + I haven't scored  → "Play & submit"
//   - COMPLETED                    → Show result (win/loss/tie)
// Theme: Event-Driven — every button maps to an HTTP event handler.
import { useState } from 'react';

const STATUS_STYLES = {
  PENDING:   'bg-yellow-500/15 text-yellow-300 border-yellow-500/40',
  ACCEPTED:  'bg-blue-500/15 text-blue-300 border-blue-500/40',
  COMPLETED: 'bg-green-500/15 text-green-300 border-green-500/40',
  DECLINED:  'bg-red-500/15 text-red-300 border-red-500/40',
};

export default function ChallengeCard({
  challenge,
  currentUserId,
  onAccept,
  onDecline,
  onPlay,
  busy,
}) {
  const isChallenger = challenge.challenger.id === currentUserId;
  const isOpponent   = challenge.opponent.id === currentUserId;
  const opponent     = isChallenger ? challenge.opponent : challenge.challenger;

  const myScore  = isChallenger ? challenge.challengerScore : challenge.opponentScore;
  const theirScore = isChallenger ? challenge.opponentScore : challenge.challengerScore;

  const awaitingMyAccept = challenge.status === 'PENDING' && isOpponent;
  const awaitingMyScore =
    challenge.status === 'ACCEPTED' &&
    (isChallenger ? challenge.challengerScore == null : challenge.opponentScore == null);

  return (
    <div className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted mb-1">
            {isChallenger ? 'You challenged' : 'Challenged you'}
          </p>
          <p className="font-semibold text-lg">{opponent.username}</p>
          <p className="text-xs text-muted mt-1">
            {new Date(challenge.createdAt).toLocaleString()}
          </p>
        </div>
        <span
          className={`text-xs font-semibold uppercase tracking-wide border rounded-full px-3 py-1 ${STATUS_STYLES[challenge.status]}`}
        >
          {challenge.status}
        </span>
      </div>

      {/* Score line */}
      {(challenge.challengerScore != null || challenge.opponentScore != null) && (
        <div className="flex items-center justify-between text-sm bg-bg/50 border border-border rounded-lg px-3 py-2">
          <span className="text-muted">Your score</span>
          <span className="font-mono">{myScore ?? '—'}</span>
          <span className="text-muted">{opponent.username}</span>
          <span className="font-mono">{theirScore ?? '—'}</span>
        </div>
      )}

      {/* Result line (COMPLETED only) */}
      {challenge.status === 'COMPLETED' && (
        <ResultLine myScore={myScore} theirScore={theirScore} />
      )}

      {/* Actions */}
      <div className="flex gap-2 flex-wrap">
        {awaitingMyAccept && (
          <>
            <button
              onClick={() => onAccept(challenge.id)}
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-banana text-black font-semibold text-sm hover:bg-banana-dark disabled:opacity-50"
            >
              Accept
            </button>
            <button
              onClick={() => onDecline(challenge.id)}
              disabled={busy}
              className="px-4 py-2 rounded-lg border border-border text-sm hover:border-red-500/50 hover:text-red-300 disabled:opacity-50"
            >
              Decline
            </button>
          </>
        )}

        {awaitingMyScore && (
          <button
            onClick={() => onPlay(challenge)}
            disabled={busy}
            className="px-4 py-2 rounded-lg bg-banana text-black font-semibold text-sm hover:bg-banana-dark disabled:opacity-50"
          >
            Play & submit score
          </button>
        )}

        {challenge.status === 'ACCEPTED' && !awaitingMyScore && (
          <p className="text-sm text-muted">
            Score submitted — waiting for {opponent.username}.
          </p>
        )}
      </div>
    </div>
  );
}

function ResultLine({ myScore, theirScore }) {
  if (myScore == null || theirScore == null) {
    return <p className="text-sm text-muted">Result pending.</p>;
  }
  if (myScore > theirScore) {
    return <p className="text-sm text-green-400 font-semibold">🏆 You won!</p>;
  }
  if (myScore < theirScore) {
    return <p className="text-sm text-red-400 font-semibold">😢 You lost.</p>;
  }
  return <p className="text-sm text-yellow-300 font-semibold">🤝 It's a tie.</p>;
}