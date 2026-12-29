'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useUser } from '@/components/AppShell';
import Link from 'next/link';

export default function ProfilePage() {
  const me = useUser();
  const router = useRouter();
  const [displayName, setDisplayName] = useState(me.displayName);
  const [message, setMessage] = useState('');

  async function save(e) {
    e.preventDefault();
    try {
      await api('/auth/me', { method: 'PATCH', body: { displayName } });
      setMessage('Name updated.');
      router.push('/settings');
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div>
      <Link href="/settings" className="muted" style={{ fontSize: 13, marginBottom: 8, display: 'block' }}>&larr; Back to Settings</Link>
      <div className="page-head">
        <div>
          <h1>Profile & Display Name</h1>
          <p className="sub">Manage your public name.</p>
        </div>
      </div>

      {message && <div className="alert alert-ok">{message}</div>}

      <form className="card" style={{ maxWidth: 640 }} onSubmit={save}>
        <div className="field">
          <label>Display Name</label>
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          <div className="hint">This is your name shown across the system</div>
        </div>
        <div className="field">
          <label>Role</label>
          <div className="badge">{me.role}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          <button type="submit" className="btn">Save Changes</button>
          <Link href="/settings" className="btn btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
