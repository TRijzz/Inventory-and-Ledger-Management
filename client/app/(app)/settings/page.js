'use client';

import { useUser } from '@/components/AppShell';
import { User, Lock, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const me = useUser();

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="sub">Your account and data.</p>
        </div>
      </div>

      <div className="card card-flush" style={{ maxWidth: 640 }}>
        <Link
          href="/settings/profile"
          className="row-between"
          style={{ width: '100%', padding: 20, display: 'flex', textDecoration: 'none', borderBottom: '1px solid var(--line)', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <User className="muted" size={20} />
            <div>
              <div style={{ fontWeight: 600, color: 'var(--ink)' }}>Display name</div>
              <div className="muted" style={{ fontSize: 13 }}>Signed in as {me.displayName}</div>
            </div>
          </div>
          <ChevronRight className="muted" size={20} />
        </Link>

        <Link
          href="/settings/password"
          className="row-between"
          style={{ width: '100%', padding: 20, display: 'flex', textDecoration: 'none', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Lock className="muted" size={20} />
            <div>
              <div style={{ fontWeight: 600, color: 'var(--ink)' }}>Password</div>
              <div className="muted" style={{ fontSize: 13 }}>Update your password</div>
            </div>
          </div>
          <ChevronRight className="muted" size={20} />
        </Link>
      </div>
    </div>
  );
}
