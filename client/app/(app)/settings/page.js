'use client';

import { useCallback, useEffect, useState, useRef } from 'react';
import { api } from '@/lib/api';
import { useUser } from '@/components/AppShell';
import { User, Lock, ChevronRight } from 'lucide-react';

function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card" style={{ width: '100%', maxWidth: '400px', margin: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <button className="link-btn" onClick={onClose}>Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const me = useUser();
  const [showNameModal, setShowNameModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [displayName, setDisplayName] = useState(me.displayName);
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', again: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setShowNameModal(false);
        setShowPasswordModal(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  async function updateName(e) {
    e.preventDefault();
    try {
      await api('/auth/me', { method: 'PATCH', body: { displayName } });
      setMessage('Name updated.');
      setShowNameModal(false);
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function updatePassword(e) {
    e.preventDefault();
    if (passwordForm.next !== passwordForm.again) return setMessage('Passwords do not match');
    try {
      await api('/auth/password', { method: 'POST', body: { current: passwordForm.current, next: passwordForm.next } });
      setMessage('Password changed.');
      setPasswordForm({ current: '', next: '', again: '' });
      setShowPasswordModal(false);
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="sub">Your account and data.</p>
        </div>
      </div>

      {message && <div className="alert alert-ok">{message}</div>}

      <div className="card card-flush" style={{ maxWidth: 640 }}>
        <button
          className="row-between"
          style={{ width: '100%', padding: 20, border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left', borderBottom: '1px solid var(--line)' }}
          onClick={() => setShowNameModal(true)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <User className="muted" size={20} />
            <div>
              <div style={{ fontWeight: 600 }}>Display name</div>
              <div className="muted" style={{ fontSize: 13 }}>Signed in as {me.displayName}</div>
            </div>
          </div>
          <ChevronRight className="muted" size={20} />
        </button>

        <button
          className="row-between"
          style={{ width: '100%', padding: 20, border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}
          onClick={() => setShowPasswordModal(true)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Lock className="muted" size={20} />
            <div>
              <div style={{ fontWeight: 600 }}>Password</div>
              <div className="muted" style={{ fontSize: 13 }}>Update your password</div>
            </div>
          </div>
          <ChevronRight className="muted" size={20} />
        </button>
      </div>

      {showNameModal && (
        <Modal title="Edit Display Name" onClose={() => setShowNameModal(false)}>
          <form onSubmit={updateName}>
            <div className="field">
              <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Display Name" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowNameModal(false)}>Cancel</button>
              <button type="submit" className="btn">Save</button>
            </div>
          </form>
        </Modal>
      )}

      {showPasswordModal && (
        <Modal title="Change Password" onClose={() => setShowPasswordModal(false)}>
          <form onSubmit={updatePassword}>
            <div className="field">
              <label>Current password</label>
              <input type="password" value={passwordForm.current} onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })} />
            </div>
            <div className="field">
              <label>New password</label>
              <input type="password" value={passwordForm.next} onChange={(e) => setPasswordForm({ ...passwordForm, next: e.target.value })} />
            </div>
            <div className="field">
              <label>Repeat new password</label>
              <input type="password" value={passwordForm.again} onChange={(e) => setPasswordForm({ ...passwordForm, again: e.target.value })} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowPasswordModal(false)}>Cancel</button>
              <button type="submit" className="btn">Save</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
