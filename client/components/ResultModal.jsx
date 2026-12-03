'use client';

// Game-over overlay.
// Mode-aware:
//   - Free play (no challengeId): shows leaderboard CTA if logged in,
//     login CTA if not.
//   - Challenge mode: shows auto-submit status + "Back to challenges" CTA.
import Link from 'next/link';

export default function ResultModal({
  score,
  loggedIn,
  challengeId,
  submitState,
  submitError,
  onRestart,
  onExit,
}) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
      <div className="bg-surface border border-border rounded-2xl p-8 w-full max-w-md text-center shadow-2xl">
        <div className="text-5xl mb-3">🍌</div>
        <h2 className="text-2xl font-bold mb-2">Game over</h2>
        <p className="text-muted text-sm mb-6">
          Final score{' '}
          <span className="text-banana font-mono font-bold text-lg">{score}</span>
        </p>

        {/* --- Challenge mode --- */}
        {challengeId && (
          <>
            {submitState === 'submitting' && (
              <p className="text-sm text-muted mb-6">Submitting score…</p>
            )}
            {submitState === 'done' && (
              <p className="text-sm text-green-400 mb-6">
                ✅ Score submitted. Waiting for your opponent — check the
                challenges page for the result.
              </p>
            )}
            {submitState === 'error' && (
              <p className="text-sm text-red-400 mb-6">
                ❌ {submitError}
              </p>
            )}

            <button
              onClick={onExit}
              className="w-full py-2.5 rounded-lg bg-banana text-black font-semibold hover:bg-banana-dark mb-2"
            >
              Back to challenges
            </button>
            <button
              onClick={onRestart}
              disabled={submitState === 'submitting'}
              className="w-full py-2.5 rounded-lg border border-border text-sm hover:border-muted disabled:opacity-50"
            >
              Play again (does not resubmit)
            </button>
          </>
        )}

        {/* --- Free play --- */}
        {!challengeId && (
          <>
            {!loggedIn && (
              <div className="mb-6">
                <p className="text-sm text-muted mb-3">
                  Log in to save this score to the leaderboard.
                </p>
                <Link
                  href="/login?redirect=%2Fplay"
                  className="inline-block px-5 py-2.5 rounded-lg bg-banana text-black font-semibold hover:bg-banana-dark"
                >
                  Log in to save
                </Link>
              </div>
            )}

            {loggedIn && (
              <p className="text-sm text-green-400 mb-6">
                {submitState === 'submitting' && 'Saving score…'}
                {submitState === 'done' && '✅ Score saved to the leaderboard.'}
                {submitState === 'error' && `❌ ${submitError}`}
              </p>
            )}

            <button
              onClick={onRestart}
              className="w-full py-2.5 rounded-lg bg-banana text-black font-semibold hover:bg-banana-dark"
            >
              Play again
            </button>

            {loggedIn && (
              <Link
                href="/leaderboard"
                className="block mt-2 text-sm text-muted hover:text-white underline"
              >
                View leaderboard →
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}