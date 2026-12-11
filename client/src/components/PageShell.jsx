/**
 * @fileoverview Shared logged-in layout: photo banner header, role nav, footer
 * @module components/PageShell
 */

import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = {
  customer: {
    items: [
      ['/customer/dashboard', 'Dashboard'],
      ['/customer/rooms', 'Search Rooms'],
      ['/customer/bookings', 'My Bookings'],
      ['/customer/payments', 'Payments'],
      ['/customer/feedback', 'Feedback'],
    ],
    tab: ['/customer/rooms', 'Book Now'],
  },
  staff: {
    items: [
      ['/staff/dashboard', 'Dashboard'],
      ['/staff/bookings', 'Bookings'],
      ['/staff/billing', 'Billing'],
      ['/staff/services', 'Services'],
      ['/customer/rooms', 'Rooms'],
      ['/admin/feedback', 'Feedback'],
    ],
    tab: ['/staff/front-desk', 'Front Desk'],
  },
  admin: {
    items: [
      ['/admin/dashboard', 'Dashboard'],
      ['/admin/rooms', 'Rooms'],
      ['/admin/services', 'Services'],
      ['/admin/users', 'Users'],
      ['/admin/staff', 'Staff'],
      ['/admin/bookings', 'Bookings'],
      ['/admin/payments', 'Payments'],
      ['/admin/feedback', 'Feedback'],
      ['/admin/settings', 'Settings'],
    ],
    tab: ['/admin/reports', 'Reports'],
  },
};

export const Flourish = ({ className = '' }) => (
  <div className={`flex justify-center mt-2 ${className}`} aria-hidden="true">
    <svg width="140" height="20" viewBox="0 0 140 20" fill="none">
      <path d="M5 10H45M95 10H135" stroke="currentColor" strokeWidth="1" />
      <path d="M52 10C58 4 64 4 70 10C76 16 82 16 88 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="70" cy="10" r="2.5" fill="currentColor" />
    </svg>
  </div>
);

export const SectionTitle = ({ children, className = '' }) => (
  <div className={`text-center mb-8 ${className}`}>
    <h2 className="font-headline text-headline-md uppercase text-on-surface">{children}</h2>
    <Flourish className="text-on-surface-muted" />
  </div>
);

export const Logo = ({ dark = false }) => (
  <Link to="/" className="flex items-center gap-0.5">
    <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-headline-md">C</span>
    <span className={`font-headline text-headline-md tracking-wide ${dark ? 'text-on-surface' : 'text-on-charcoal'}`}>heckInn</span>
  </Link>
);

const STATUS_CHIP = {
  pending: 'bg-status-pending-bg text-status-pending-text',
  approved: 'bg-status-approved-bg text-status-approved-text',
  checked_in: 'bg-status-checked-in-bg text-status-checked-in-text',
  checked_out: 'bg-status-checked-out-bg text-status-checked-out-text',
  cancelled: 'bg-status-cancelled-bg text-status-cancelled-text',
  paid: 'bg-status-checked-in-bg text-status-checked-in-text',
  failed: 'bg-status-cancelled-bg text-status-cancelled-text',
  available: 'bg-status-checked-in-bg text-status-checked-in-text',
  booked: 'bg-status-approved-bg text-status-approved-text',
  maintenance: 'bg-status-pending-bg text-status-pending-text',
  active: 'bg-status-checked-in-bg text-status-checked-in-text',
  inactive: 'bg-status-checked-out-bg text-status-checked-out-text',
};

export const StatusChip = ({ status }) => (
  <span className={`ci-chip ${STATUS_CHIP[status] || 'bg-surface-subtle text-on-surface-muted'}`}>
    {status === 'booked' ? 'occupied' : String(status || '').replace('_', ' ')}
  </span>
);

const PageShell = ({ title, image = '/images/hero-dusk-resort.jpg', children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const nav = NAV[user?.role] || NAV.customer;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <section className="relative w-full min-h-[290px] overflow-hidden flex flex-col justify-between pb-10 print:hidden">
        <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-charcoal/65" />

        <header className="relative z-20 w-full">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <Logo />
            <div className="flex items-center gap-4">
              <Link to="/profile" title="My profile" className="inline-flex items-center gap-2 text-body-sm text-on-charcoal hover:text-white">
                <span className="material-symbols-outlined">account_circle</span>
                <span className="hidden sm:inline">{user?.name}</span>
                <span className="hidden sm:inline text-on-charcoal/60 capitalize">({user?.role})</span>
              </Link>
              <button onClick={handleLogout} className="inline-flex items-center gap-1.5 bg-surface text-on-surface px-4 py-1.5 rounded-full font-label text-label-sm uppercase hover:bg-surface-subtle transition-colors">
                <span className="material-symbols-outlined">logout</span>
                <span>Log out</span>
              </button>
            </div>
          </div>

          <nav aria-label="Main navigation" className="max-w-6xl mx-auto px-6">
            <div className="bg-surface rounded shadow-lg flex items-center justify-between overflow-hidden">
              <ul className="flex items-center gap-6 px-6 py-4 overflow-x-auto">
                {nav.items.map(([to, label]) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end
                      className={({ isActive }) =>
                        `font-label text-label-sm uppercase whitespace-nowrap ${isActive ? 'text-primary' : 'text-on-surface hover:text-primary'}`
                      }
                    >
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <Link to={nav.tab[0]} className="angled-tab bg-primary hover:bg-crimson text-on-primary font-label text-label-sm uppercase px-6 sm:px-9 py-4 shrink-0 transition-colors">
                {nav.tab[1]}
              </Link>
            </div>
          </nav>
        </header>

        <div className="relative z-10 max-w-6xl mx-auto w-full px-6 text-center pt-6">
          <h1 className="font-script text-script-banner-mobile md:text-script-banner text-on-charcoal">{title}</h1>
          <Flourish className="text-on-charcoal/70 mt-1" />
        </div>
      </section>

      <main className="flex-1 bg-surface py-12 px-6 print:p-0">
        <div className="max-w-6xl mx-auto space-y-12">{children}</div>
      </main>

      <footer className="bg-footer-dark text-on-charcoal/70 py-6 px-6 text-center text-body-sm print:hidden">
        © {new Date().getFullYear()} CheckInn Boutique Hotel • Road 71, Gulshan-2, Dhaka
      </footer>
    </div>
  );
};

export default PageShell;

export const Modal = ({ title, onClose, children, wide = false }) => (
  <div className="fixed inset-0 z-50 bg-charcoal/70 flex items-center justify-center p-4" onClick={onClose}>
    <div className={`bg-surface rounded shadow-2xl w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between px-6 py-4 border-b border-outline sticky top-0 bg-surface">
        <h2 className="font-headline text-headline-md">{title}</h2>
        <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full hover:bg-surface-subtle flex items-center justify-center">
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

export const InfoRow = ({ label, children }) => (
  <div className="flex items-start justify-between gap-4 py-2 border-b border-outline last:border-0">
    <span className="ci-label text-on-surface-muted pt-0.5">{label}</span>
    <span className="text-body-md text-right">{children}</span>
  </div>
);

export const FormField = ({ label, children, className = '' }) => (
  <label className={`flex flex-col gap-1.5 ${className}`}>
    <span className="ci-label">{label}</span>
    {children}
  </label>
);

export const EmptyState = ({ children }) => (
  <div className="ci-card p-10 text-center text-on-surface-muted">{children}</div>
);

/** Prev / next pager for API lists that return { page, pages, total } */
export const Pager = ({ pagination, onPage }) => {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages, total } = pagination;
  return (
    <div className="flex items-center justify-between gap-4 pt-4 text-body-sm text-on-surface-muted">
      <span>Page {page} of {pages} • {total} total</span>
      <div className="flex gap-2">
        <button type="button" className="ci-btn-ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
        <button type="button" className="ci-btn-ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  );
};
