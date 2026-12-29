'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function PasswordPage() {
  const router = useRouter();
  const [form, setForm] = useState({ current: '', next: '', again: '' });
  const [error, setError] = useState('');

  async function save(e) {
    e.preventDefault();
    setError('');
    if (form.next !== form.again) return setError('Passwords do not match');
    if (form.next.length < 8) return setError('New password must be at least 8 characters');
    try {
      await api('/auth/password', { method: 'POST', body: { current: form.current, next: form.next } });
      router.push('/settings');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <Link href="/settings" className="muted" style={{ fontSize: 13, marginBottom: 8, display: 'block' }}>&larr; Back to Settings</Link>
      <div className="page-head">
        <div>
          <h1>Password & Security</h1>
          <p className="sub">Update your password to keep your account secure.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="card" style={{ maxWidth: 640 }} onSubmit={save}>
        <div className="field">
          <label>Current password</label>
          <input type="password" required value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} />
        </div>
        <div className="field">
          <label>New password</label>
          <input type="password" required minLength={8} value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} />
          <div className="hint">At least 8 characters.</div>
        </div>
        <div className="field">
          <label>Repeat new password</label>
          <input type="password" required minLength={8} value={form.again} onChange={(e) => setForm({ ...form, again: e.target.value })} />
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          <button type="submit" className="btn">Save Changes</button>
          <Link href="/settings" className="btn btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
