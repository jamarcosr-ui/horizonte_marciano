import React from 'react';

export const IconLogo = (props) => (
  <svg viewBox="0 0 24 24" role="img" aria-label="Logo Marte minimal" {...props}>
    <defs>
      <radialGradient id="marsSoft" cx="50%" cy="45%" r="70%">
        <stop offset="0%" stopColor="#ffad6b"/>
        <stop offset="100%" stopColor="#ea6612"/>
      </radialGradient>
    </defs>
    <circle cx="12" cy="12" r="10" fill="url(#marsSoft)"/>
    <ellipse cx="12" cy="5.6" rx="2.2" ry="0.9" fill="rgba(255,255,255,0.35)"/>
    <ellipse cx="12" cy="18.4" rx="1.8" ry="0.7" fill="rgba(255,255,255,0.25)"/>
    <path d="M3 13c4-1 7-3 12-3 2 0 4 .3 6 .8" stroke="#2e2e2e" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
  </svg>
);

export const IconArrow  = (p) => (<svg viewBox="0 0 24 24" {...p}><path d="M5 12h12m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>);
export const IconBolt   = (p) => (<svg viewBox="0 0 24 24" {...p}><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/></svg>);
export const IconWind   = (p) => (<svg viewBox="0 0 24 24" {...p}><path d="M4 10h10a2 2 0 1 0-2-2H9a2 2 0 1 1 0-4h1M3 14h12a2 2 0 0 1 0 4H9" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>);
export const IconThermo = (p) => (<svg viewBox="0 0 24 24" {...p}><path d="M9 5a3 3 0 1 1 6 0v7.1a4.5 4.5 0 1 1-6 0V5Zm6 7.3V5a3 3 0 1 0-6 0v7.3a3.5 3.5 0 1 0 6 0Z"/></svg>);
export const IconUp     = (p) => (<svg viewBox="0 0 24 24" {...p}><path d="m6 14 6-6 6 6" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>);
