'use client';

// Form to send a challenge by username.
// Kept as its own component so the /challenges page stays readable.
import { useState } from 'react';

export default function CreateChallengeForm({ onCreate }) {
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      await onCreate(username.trim());
      setSuccess(`Challenge sent to ${username.trim()} 🍌`);
      setUsername('');
    } catch (err) {
      setError(err.message || 'Could not send challenge');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="bg-surface border border-border rounded-2xl p-5 space-y-3"
    >
      <h2 className="font-semibold">Challenge a player</h2>
      <p className="text-sm text-muted">
        Type their username — they'll get the challenge in their inbox.
      </p>

      <div className="flex gap-2">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="opponent username"
          minLength={3}
          className="flex-1 px-3 py-2 rounded-lg bg-bg border border-border focus:border-banana outline-none"
        />
        <button
          type="submit"
          disabled={busy || !username.trim()}
          className="px-4 py-2 rounded-lg bg-banana text-black font-semibold hover:bg-banana-dark disabled:opacity-50"
        >
          {busy ? 'Sending…' : 'Send'}
        </button>
      </div>

      {error && (
        <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-2">
          {error}
        </div>
      )}
      {success && (
        <div className="text-sm text-green-400 bg-green-500/10 border border-green-500/30 rounded-lg p-2">
          {success}
        </div>
      )}
    </form>
  );
}