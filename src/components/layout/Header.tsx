'use client';

import { Moon, Sun, LogIn, LogOut } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';
import { signIn, signOut, useSession } from 'next-auth/react';

export function Header() {
  const { theme, toggleTheme } = useApp();
  const { data: session, status } = useSession();

  return (
    <header className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div className="header-left">
      </div>
      <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {status === 'authenticated' && session?.user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {session.user.image && (
              <img src={session.user.image} alt="Avatar" style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
            )}
            <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{session.user.name}</span>
            <button
              className="btn btn-outline"
              onClick={() => signOut()}
              title="Sign Out"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.75rem' }}
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        ) : (
          <button
            className="btn btn-primary"
            onClick={() => signIn('google')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.75rem' }}
          >
            <LogIn size={16} /> Sign In
          </button>
        )}
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
