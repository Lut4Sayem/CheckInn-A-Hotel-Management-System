/**
 * @fileoverview Full-screen photo layout shared by the auth pages
 * @module components/AuthLayout
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import { Logo } from './PageShell';

const TABS = [
  ['/login', 'Sign In'],
  ['/register', 'Register'],
  ['/forgot-password', 'Reset'],
];

export const Field = ({ label, icon, children }) => (
  <label className="flex flex-col gap-1.5">
    <span className="ci-label">{label}</span>
    <div className="relative flex items-center">
      {icon && <span className="material-symbols-outlined text-on-surface-muted absolute left-3 pointer-events-none" aria-hidden="true">{icon}</span>}
      {children}
    </div>
  </label>
);

const AuthLayout = ({ hero, title, subtitle, tabs = true, children }) => (
  <div className="min-h-screen relative flex flex-col items-center justify-center px-6 py-12 bg-charcoal">
    <img src="/images/hero-dusk-resort.jpg" alt="" className="fixed inset-0 w-full h-full object-cover" />
    <div className="fixed inset-0 bg-charcoal/70" />

    <main className="relative z-10 w-full max-w-md flex flex-col items-center gap-6">
      <div className="text-center flex flex-col items-center">
        <div className="mb-3"><Logo /></div>
        <h1 className="font-script text-script-banner-mobile md:text-script-banner text-on-charcoal">{hero}</h1>
      </div>

      <div className="w-full bg-surface rounded shadow-2xl border border-outline p-8">
        {tabs && (
          <div className="grid grid-cols-3 border-b border-outline mb-6">
            {TABS.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `pb-3 font-label text-label-sm uppercase text-center border-b-2 ${isActive ? 'text-primary border-primary' : 'text-on-surface-muted hover:text-on-surface border-transparent'}`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        )}
        <div className="text-center mb-5">
          <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
          <p className="text-body-sm text-on-surface-muted mt-1">{subtitle}</p>
        </div>
        {children}
      </div>
    </main>
  </div>
);

export default AuthLayout;
