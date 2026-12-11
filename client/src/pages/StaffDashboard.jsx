/**
 * @fileoverview Staff dashboard page
 * @module pages/StaffDashboard
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import PageShell, { SectionTitle } from '../components/PageShell';


const StaffDashboard = () => {
  const { user } = useAuth();

  const [tasks, setTasks] = useState({
    checkInsToday: 0,
    checkOutsToday: 0,
    pendingBookings: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await api.get('/staff/tasks-today');

        // backend থেকে যা আসবে সেটা safe ভাবে set করছি
        setTasks({
          checkInsToday: res.data?.data?.checkInsToday ?? res.data?.data?.checkins ?? 0,
          checkOutsToday: res.data?.data?.checkOutsToday ?? res.data?.data?.checkouts ?? 0,
          pendingBookings: res.data?.data?.pendingBookings ?? res.data?.data?.pending ?? 0,
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load today's tasks");
        console.error('Error fetching staff tasks:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user && ['staff', 'admin'].includes(user.role)) {
      fetchTasks();
    } else {
      setLoading(false);
    }
  }, [user]);


  const statCards = [
    ['Check-ins Today', tasks.checkInsToday, 'login'],
    ['Check-outs Today', tasks.checkOutsToday, 'logout'],
    ['Pending Bookings', tasks.pendingBookings, 'hourglass_top'],
  ];

  const tiles = [
    ['/staff/front-desk', '/images/lobby-concierge.jpg', 'Front Desk', 'Arrivals, departures & in-house'],
    ['/staff/bookings', '/images/double-room.jpg', 'Bookings', 'Approve, check in & check out'],
    ['/staff/billing', '/images/signature-dining.jpg', 'Billing', 'Invoices & payments'],
    ['/staff/services', '/images/express-laundry.jpg', 'Booking Services', 'Add services to a stay'],
    ['/customer/rooms', '/images/executive-suite.jpg', 'Rooms', 'Search room availability'],
    ['/admin/feedback', '/images/spa-lounge.jpg', 'Feedback', 'Read & reply to guests'],
  ];

  const firstName = (user?.name || 'team').split(' ')[0];

  return (
    <PageShell title={`Good day, ${firstName}`} image="/images/lobby-concierge.jpg">
      {error && <div className="ci-error">{error}</div>}

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {statCards.map(([label, value, icon], i) => (
          <div key={label} className={`rounded shadow-sm p-6 flex items-center justify-between ${i === 0 ? 'bg-primary text-on-primary' : 'ci-card'}`}>
            <div>
              <p className={`ci-label ${i === 0 ? 'text-on-primary/80' : 'text-on-surface-muted'}`}>{label}</p>
              <p className="font-headline text-section-title tabular-nums mt-1">{loading ? '…' : value}</p>
            </div>
            <span className={`w-12 h-12 rounded flex items-center justify-center ${i === 0 ? 'bg-on-primary/15' : 'bg-surface-subtle text-primary'}`}>
              <span className="material-symbols-outlined">{icon}</span>
            </span>
          </div>
        ))}
      </section>

      <section>
        <SectionTitle>Today's Workspace</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tiles.map(([to, img, title, text]) => (
            <Link key={to} to={to} className="group relative rounded shadow-md overflow-hidden h-56 flex items-end">
              <img src={img} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-transparent" />
              <div className="relative p-5 w-full flex items-end justify-between text-on-charcoal">
                <div>
                  <h3 className="font-headline text-title-sm uppercase">{title}</h3>
                  <p className="text-body-sm text-on-charcoal/80">{text}</p>
                </div>
                <span className="w-9 h-9 rounded-full bg-primary flex items-center justify-center group-hover:bg-crimson">
                  <span className="material-symbols-outlined">arrow_forward</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
};

export default StaffDashboard;
