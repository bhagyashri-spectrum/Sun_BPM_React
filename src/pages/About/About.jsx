import React from 'react';

export default function About() {
  return (
    <div className="fade-in" style={{ maxWidth: 540, margin: '0 auto', textAlign: 'center', paddingTop: 20 }}>
      <div style={{
        width: 90, height: 90, borderRadius: '50%',
        background: 'rgba(255,152,0,0.12)',
        border: '2px solid var(--accent)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 38, margin: '0 auto 20px',
      }}>☀</div>

      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--accent)', marginBottom: 12 }}>
        Sun BPM
      </h2>

      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 28 }}>
        A workflow automation system powered by Sun BPM.<br />
        Streamline your business processes with efficiency and control.
      </p>

      <div style={{
        background: 'var(--surface)',
        borderRadius: 'var(--radius-lg)',
        padding: '16px 24px',
        border: '1px solid var(--border)',
        display: 'inline-block',
        fontSize: 13,
        color: 'var(--text-muted)',
      }}>
        Version 1.0.0 &nbsp;•&nbsp; Powered by Pristine IT-Code Pvt Ltd
      </div>
    </div>
  );
}
