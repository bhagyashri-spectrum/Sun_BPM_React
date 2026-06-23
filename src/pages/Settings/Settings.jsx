import React from 'react';
import { useTheme } from '../../context/ThemeContext';

export default function Settings() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="fade-in" style={{ maxWidth: 600, margin: '0 auto' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 24, color: 'var(--text-primary)' }}>
        Settings
      </h2>

      <div style={{
        background: 'var(--surface)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px 24px',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Dark Mode</p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
              Toggle between light and dark theme
            </p>
          </div>
          <button
            onClick={toggleTheme}
            style={{
              padding: '8px 18px',
              borderRadius: 10,
              border: '1.5px solid var(--accent)',
              background: theme === 'dark' ? 'var(--accent)' : 'transparent',
              color: theme === 'dark' ? '#fff' : 'var(--accent)',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              fontFamily: 'var(--font-body)',
            }}
          >
            {theme === 'dark' ? 'On' : 'Off'}
          </button>
        </div>
      </div>
    </div>
  );
}
