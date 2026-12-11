/**
 * @fileoverview Public home page
 * @module pages/Home
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import formatCurrency from '../utils/formatCurrency';
import { getRoomImage } from '../utils/roomImages';
import { useAuth } from '../context/AuthContext';
import { Flourish, Logo } from '../components/PageShell';

const HERO_IMAGES = ['/images/hero-dusk-resort.jpg', '/images/pool-evening.jpg', '/images/lobby-concierge.jpg'];

const ROOM_TYPES = [
  { type: 'single', name: 'Single Room', note: 'Queen bed • Courtyard view' },
  { type: 'double', name: 'Double Room', note: 'Twin beds • Balcony terrace' },
  { type: 'suite', name: 'Executive Suite', note: 'King bed • Private lounge' },
];

const GALLERY = [
  ['dining', '/images/signature-dining.jpg', 'Chef-curated signature dining'],
  ['dining', '/images/dining-platter.jpg', 'Evening candlelit dining lounge'],
  ['pool', '/images/pool-evening.jpg', 'Illuminated courtyard swimming pool'],
  ['rooms', '/images/executive-suite.jpg', 'Waterfront executive suite interior'],
  ['services', '/images/spa-lounge.jpg', 'Tranquil spa and wellness lounge'],
  ['services', '/images/lobby-concierge.jpg', '24-hour concierge and reception desk'],
];

const EVENTS = [
  ['25', 'April', '/images/event-gala.jpg', 'Waterfront Courtyard Jazz & Chef\'s Grill Evening from 7:30 PM.'],
  ['15', 'May', '/images/signature-dining.jpg', 'Seasonal Heritage Tasting Menu at The Crimson Terrace.'],
  ['22', 'June', '/images/pool-evening.jpg', 'Twilight Poolside Acoustic Lounge for in-house guests.'],
];

const NAV_LINKS = [
  ['#welcome', 'About Us'],
  ['#welcome', 'Rooms'],
  ['#why-choose-us', 'Services'],
  ['#why-choose-us', 'Gallery'],
  ['#events', 'Events'],
  ['#footer', 'Contact'],
];

const selectClass = 'w-full rounded border border-outline-strong bg-surface px-3 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary';

const Home = () => {
  const [rooms, setRooms] = useState([]);
  const [slide, setSlide] = useState(0);
  const [filter, setFilter] = useState('all');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setSubscribing(true);
    try {
      const response = await api.post('/newsletter', { email: newsletterEmail });
      setNewsletterMessage(response.data.message);
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterMessage(err.response?.data?.message || 'Could not subscribe right now. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/rooms?status=available')
      .then((res) => setRooms(res.data.data.rooms || []))
      .catch(() => setRooms([]));
  }, []);

  // Lowest available nightly price per room type
  const fromPrice = (type) => {
    const prices = rooms.filter((r) => r.type === type).map((r) => r.pricePerNight);
    return prices.length ? Math.min(...prices) : null;
  };

  const accountLink = isAuthenticated && user ? `/${user.role}/dashboard` : '/login';
  const bookNow = (e) => {
    e?.preventDefault();
    navigate('/customer/rooms');
  };
  const nextSlide = (step) => setSlide((s) => (s + step + HERO_IMAGES.length) % HERO_IMAGES.length);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {/* Hero + header + booking bar */}
      <section className="relative w-full">
        <div className="relative min-h-[680px] w-full overflow-hidden flex flex-col justify-between pb-24">
          {HERO_IMAGES.map((src, i) => (
            <img key={src} src={src} alt="CheckInn resort" className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${i === slide ? 'opacity-100' : 'opacity-0'}`} />
          ))}
          <div className="absolute inset-0 bg-charcoal/55" />

          <header className="relative z-20 w-full">
            <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
              <Logo />
              <div className="flex items-center gap-5">
                <div className="hidden sm:flex items-center gap-3 text-on-charcoal/80">
                  <a href="#footer" aria-label="Location" className="hover:text-on-charcoal transition-colors"><span className="material-symbols-outlined">public</span></a>
                  <a href="#why-choose-us" aria-label="Photo gallery" className="hover:text-on-charcoal transition-colors"><span className="material-symbols-outlined">photo_camera</span></a>
                  <a href="#footer" aria-label="Contact" className="hover:text-on-charcoal transition-colors"><span className="material-symbols-outlined">mail</span></a>
                </div>
                {!isAuthenticated && (
                  <Link to="/login" className="inline-flex items-center gap-2 bg-primary text-on-primary px-4 py-1.5 rounded-full font-label text-label-sm uppercase hover:bg-crimson transition-colors">
                    <span className="material-symbols-outlined">play_circle</span>
                    <span>Try Demo</span>
                  </Link>
                )}
                <Link to={accountLink} className="inline-flex items-center gap-2 bg-surface text-on-surface px-4 py-1.5 rounded-full font-label text-label-sm uppercase hover:bg-surface-subtle transition-colors">
                  <span className="material-symbols-outlined">person</span>
                  <span>{isAuthenticated ? 'My Account' : 'Login / Sign up'}</span>
                </Link>
              </div>
            </div>
            <nav aria-label="Primary navigation" className="max-w-6xl mx-auto px-6">
              <div className="bg-surface rounded shadow-lg flex items-center justify-between overflow-hidden">
                <ul className="flex items-center gap-6 px-6 py-4 overflow-x-auto">
                  <li><Link to="/" className="font-label text-label-sm uppercase text-primary whitespace-nowrap">Home</Link></li>
                  {NAV_LINKS.map(([href, label]) => (
                    <li key={label}>
                      <a href={href} className="font-label text-label-sm uppercase text-on-surface hover:text-primary whitespace-nowrap">{label}</a>
                    </li>
                  ))}
                </ul>
                <Link to="/customer/rooms" className="angled-tab bg-primary hover:bg-crimson text-on-primary font-label text-label-sm uppercase px-6 sm:px-9 py-4 shrink-0 transition-colors">Book Now</Link>
              </div>
            </nav>
          </header>

          <div className="relative z-10 max-w-6xl mx-auto w-full px-6 flex items-center justify-between my-auto pt-10">
            <button type="button" onClick={() => nextSlide(-1)} aria-label="Previous slide" className="w-11 h-11 rounded-full bg-surface text-on-surface shadow-md flex items-center justify-center hover:bg-surface-subtle transition-colors shrink-0">
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <div className="text-center max-w-2xl mx-auto px-4">
              <h1 className="font-script text-script-hero-mobile md:text-script-hero text-on-charcoal drop-shadow">Welcome to CheckInn</h1>
              <div className="flex items-center justify-center gap-4 mt-2 mb-6">
                <span className="h-px w-12 bg-on-charcoal/50" />
                <p className="font-label text-label-lg uppercase text-on-charcoal tracking-widest">The Place You're Looking For</p>
                <span className="h-px w-12 bg-on-charcoal/50" />
              </div>
              <a href="#welcome" className="inline-flex items-center gap-2 border border-on-charcoal bg-charcoal/40 hover:bg-surface hover:text-on-surface text-on-charcoal font-label text-label-sm uppercase px-6 py-3 rounded transition-colors">
                <span>Explore Now</span>
                <span className="material-symbols-outlined">arrow_forward</span>
              </a>
            </div>
            <button type="button" onClick={() => nextSlide(1)} aria-label="Next slide" className="w-11 h-11 rounded-full bg-surface text-on-surface shadow-md flex items-center justify-center hover:bg-surface-subtle transition-colors shrink-0">
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        </div>

        <div className="relative z-20 max-w-5xl mx-auto px-6 -mt-12">
          <form onSubmit={bookNow} className="bg-surface rounded shadow-xl border border-outline p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <label className="flex flex-col gap-1.5">
              <span className="ci-label">Room Type</span>
              <select className={selectClass}>
                <option>All Room Types</option>
                {ROOM_TYPES.map((r) => <option key={r.type}>{r.name}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="ci-label">Check-In</span>
              <input type="date" className={selectClass} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="ci-label">Check-Out</span>
              <input type="date" className={selectClass} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="ci-label">Guests</span>
              <select className={selectClass} defaultValue="2">
                <option value="1">1 Guest</option>
                <option value="2">2 Guests</option>
                <option value="3">3 Guests</option>
                <option value="4">4 Guests</option>
              </select>
            </label>
            <button type="submit" className="ci-btn w-full">Book Now</button>
          </form>
        </div>
      </section>

      {/* Welcome band */}
      <section id="welcome" className="bg-surface py-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="font-headline text-section-title uppercase text-on-surface">Welcome to CheckInn</h2>
          <Flourish className="text-on-surface-muted my-3" />
          <p className="text-body-md text-on-surface-muted max-w-2xl mx-auto mb-10">
            CheckInn blends timeless architectural warmth with attentive Bangladeshi hospitality. Whether you are here for a quiet weekend retreat or an executive stay, every room is curated for unhurried comfort.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {ROOM_TYPES.map((r) => (
              <article key={r.type} className="bg-surface border border-outline rounded shadow-md overflow-hidden text-left">
                <img src={getRoomImage({ type: r.type })} alt={r.name} className="w-full h-60 object-cover" />
                <div className="p-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-headline text-title-sm uppercase text-on-surface">{r.name}</h3>
                    <p className="text-body-sm text-on-surface-muted">{r.note}</p>
                  </div>
                  {fromPrice(r.type) !== null && (
                    <span className="font-headline text-title-sm text-primary tabular-nums">
                      {formatCurrency(fromPrice(r.type))}<span className="text-body-sm text-on-surface-muted font-normal">/night</span>
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
          <Link to="/customer/rooms" className="ci-btn px-8">View All</Link>
        </div>
      </section>

      {/* Why choose us band */}
      <section id="why-choose-us" className="bg-charcoal text-on-charcoal py-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="font-headline text-section-title uppercase text-on-charcoal">Why Choose Us?</h2>
          <Flourish className="text-on-charcoal/70 my-3" />
          <div className="flex flex-wrap items-center justify-center gap-6 mt-4 mb-10">
            {['all', 'rooms', 'dining', 'pool', 'services'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`font-label text-label-sm uppercase pb-1 border-b-2 transition-colors ${filter === f ? 'text-on-charcoal border-crimson' : 'text-on-charcoal/70 hover:text-on-charcoal border-transparent'}`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {GALLERY.filter(([cat]) => filter === 'all' || cat === filter).map(([, src, alt]) => (
              <div key={src} className="overflow-hidden rounded">
                <img src={src} alt={alt} className="w-full h-56 object-cover hover:scale-105 transition-transform duration-500" />
              </div>
            ))}
          </div>
          <Link to="/customer/rooms" className="ci-btn px-8">View All</Link>
        </div>
      </section>

      {/* Events band */}
      <section id="events" className="bg-surface py-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <p className="font-label text-label-sm uppercase text-on-surface-muted tracking-widest">Upcoming</p>
          <h2 className="font-headline text-section-title uppercase text-on-surface mt-1">Events</h2>
          <Flourish className="text-on-surface-muted my-3 mb-10" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {EVENTS.map(([day, month, src, text]) => (
              <article key={day + month} className="bg-surface border border-outline rounded shadow-md overflow-hidden">
                <img src={src} alt="" className="w-full h-56 object-cover" />
                <div className="flex items-stretch">
                  <div className="bg-primary text-on-primary px-4 py-3 flex flex-col items-center justify-center shrink-0 min-w-[72px]">
                    <span className="font-headline text-headline-md leading-none">{day}</span>
                    <span className="font-label text-label-sm uppercase mt-1">{month}</span>
                  </div>
                  <div className="p-4 flex items-center">
                    <p className="text-body-sm text-on-surface">{text}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="footer" className="relative bg-footer-dark text-on-charcoal overflow-hidden mt-auto">
        <img src="/images/hero-dusk-resort.jpg" alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none" />
        <div className="relative z-10 max-w-6xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <h3 className="font-headline text-title-sm uppercase mb-4">Address</h3>
            <ul className="space-y-3 text-body-sm text-on-charcoal/80">
              <li className="flex items-start gap-2.5"><span className="material-symbols-outlined text-crimson">location_on</span><span>Road 71, Gulshan-2, Dhaka 1212</span></li>
              <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-crimson">call</span><span>+880 2-8834510</span></li>
              <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-crimson">mail</span><span>concierge@checkinn.com.bd</span></li>
            </ul>
          </div>
          <div>
            <h3 className="font-headline text-title-sm uppercase mb-4">Information</h3>
            <ul className="space-y-2 text-body-sm text-on-charcoal/80">
              <li><a href="#welcome" className="hover:text-on-charcoal">About CheckInn</a></li>
              <li><Link to="/customer/rooms" className="hover:text-on-charcoal">Rooms &amp; Suites</Link></li>
              <li><a href="#events" className="hover:text-on-charcoal">Upcoming Events</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-headline text-title-sm uppercase mb-4">My Account</h3>
            <ul className="space-y-2 text-body-sm text-on-charcoal/80">
              <li><Link to="/customer/dashboard" className="hover:text-on-charcoal">Guest Dashboard</Link></li>
              <li><Link to="/customer/bookings" className="hover:text-on-charcoal">My Bookings</Link></li>
              <li><Link to="/customer/payments" className="hover:text-on-charcoal">Payments &amp; Invoices</Link></li>
              <li><Link to="/customer/feedback" className="hover:text-on-charcoal">Guest Feedback</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-headline text-title-sm uppercase mb-4">Newsletter</h3>
            <p className="text-body-sm text-on-charcoal/80 mb-4">Subscribe to receive seasonal offers and dining invitations.</p>
            <form className="flex" onSubmit={handleSubscribe}>
              <input type="email" required value={newsletterEmail} onChange={(e) => setNewsletterEmail(e.target.value)} placeholder="Your email address" aria-label="Email for newsletter" className="w-full rounded-l border-0 bg-surface px-3 py-2 text-body-sm text-on-surface focus:ring-0" />
              <button type="submit" disabled={subscribing} className="bg-primary hover:bg-crimson text-on-primary font-label text-label-sm uppercase px-4 py-2 rounded-r transition-colors disabled:opacity-60">{subscribing ? '...' : 'Send'}</button>
            </form>
            {newsletterMessage && <p role="status" className="text-body-sm text-on-charcoal/80 mt-2">{newsletterMessage}</p>}
          </div>
        </div>
        <div className="relative z-10 border-t border-on-charcoal/10 py-5 text-center text-body-sm text-on-charcoal/60">
          © {new Date().getFullYear()} CheckInn Boutique Hotel. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Home;
