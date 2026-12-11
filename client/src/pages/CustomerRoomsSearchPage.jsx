/**
 * @fileoverview Customer room search page with filters
 * @module pages/CustomerRoomsSearchPage
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import formatCurrency, { hotelSettings } from '../utils/formatCurrency';
import { getRoomImage } from '../utils/roomImages';
import PageShell, { StatusChip } from '../components/PageShell';

const CustomerRoomsSearchPage = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [bookingRoomId, setBookingRoomId] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [guests, setGuests] = useState(1);
  const { user } = useAuth();
  // Staff and admin use this page for walk-in bookings on behalf of a guest
  const isWalkIn = user?.role !== 'customer';
  const [walkInGuest, setWalkInGuest] = useState({ guestName: '', guestEmail: '' });
  const [filters, setFilters] = useState({
    type: '',
    minPrice: '',
    maxPrice: '',
    amenities: '',
    checkInDate: '',
    checkOutDate: '',
  });

  useEffect(() => {
    searchRooms();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const searchRooms = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccessMessage('');

      const params = new URLSearchParams();
      if (filters.type) params.append('type', filters.type);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.amenities) params.append('amenities', filters.amenities);
      if (filters.checkInDate) params.append('checkInDate', filters.checkInDate);
      if (filters.checkOutDate)
        params.append('checkOutDate', filters.checkOutDate);

      const response = await api.get(`/rooms?${params.toString()}`);
      setRooms(response.data.data.rooms || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to search rooms');
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchRooms();
  };

  const handleClearFilters = () => {
    setFilters({
      type: '',
      minPrice: '',
      maxPrice: '',
      amenities: '',
      checkInDate: '',
      checkOutDate: '',
    });
    setTimeout(() => {
      searchRooms();
    }, 100);
  };

  const checkAvailability = async () => {
    if (!filters.checkInDate || !filters.checkOutDate) {
      setError('Please select check-in and check-out dates');
      return;
    }

    try {
      setLoading(true);
      const response = await api.get(
        `/rooms/availability?checkInDate=${filters.checkInDate}&checkOutDate=${filters.checkOutDate}`
      );
      const availableRooms = response.data.data.availableRooms || [];
      setRooms(availableRooms);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check availability');
    } finally {
      setLoading(false);
    }
  };

  const handleBookRoom = async (roomId) => {
    if (!filters.checkInDate || !filters.checkOutDate) {
      setError('Please select check-in and check-out dates before booking');
      return;
    }

    setError('');
    setSuccessMessage('');
    setBookingRoomId(roomId);

    try {
      await api.post('/bookings', {
        roomId,
        checkInDate: filters.checkInDate,
        checkOutDate: filters.checkOutDate,
        numberOfGuests: guests,
        ...(isWalkIn ? walkInGuest : {}),
      });

      setSuccessMessage(
        isWalkIn
          ? `Walk-in booking confirmed for ${walkInGuest.guestEmail}. It is already approved and shows under Bookings.`
          : 'Booking request submitted! You can view it under My Bookings.'
      );
      if (isWalkIn) setWalkInGuest({ guestName: '', guestEmail: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create booking');
    } finally {
      setBookingRoomId(null);
    }
  };

  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];

  const nights =
    filters.checkInDate && filters.checkOutDate
      ? Math.max(0, Math.round((new Date(filters.checkOutDate) - new Date(filters.checkInDate)) / 86400000))
      : 0;

  const AMENITY_ICONS = { wifi: 'wifi', breakfast: 'restaurant', 'air conditioning': 'ac_unit', tv: 'tv', 'room service': 'room_service', 'mini bar': 'local_bar', jacuzzi: 'hot_tub', balcony: 'balcony', 'living area': 'weekend' };

  const field = (label, input) => (
    <label className="flex flex-col gap-1.5">
      <span className="ci-label">{label}</span>
      {input}
    </label>
  );

  return (
    <PageShell title={isWalkIn ? 'Walk-in booking' : 'Find your perfect room'} image="/images/double-room.jpg">
      <form onSubmit={handleSearch} className="bg-surface border border-outline rounded shadow-md p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
        {field('Check-In', <input type="date" name="checkInDate" value={filters.checkInDate} onChange={handleFilterChange} min={today} className="w-full rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />)}
        {field('Check-Out', <input type="date" name="checkOutDate" value={filters.checkOutDate} onChange={handleFilterChange} min={filters.checkInDate || today} className="w-full rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />)}
        {field('Room Type', (
          <select name="type" value={filters.type} onChange={handleFilterChange} className="w-full rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
            <option value="">All Types</option>
            <option value="single">Single</option>
            <option value="double">Double</option>
            <option value="suite">Suite</option>
          </select>
        ))}
        {field(`Min Price (${hotelSettings.currencySymbol})`, <input type="number" name="minPrice" value={filters.minPrice} onChange={handleFilterChange} min="0" placeholder="0" className="w-full rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary tabular-nums" />)}
        {field(`Max Price (${hotelSettings.currencySymbol})`, <input type="number" name="maxPrice" value={filters.maxPrice} onChange={handleFilterChange} min="0" placeholder="No limit" className="w-full rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary tabular-nums" />)}
        <button type="submit" className="ci-btn-sm py-2.5">Filter Rooms</button>
        <div className="sm:col-span-2 lg:col-span-6 flex flex-wrap items-center gap-3 pt-3 border-t border-outline">
          <span className="ci-label text-on-surface-muted">Amenities:</span>
          <input type="text" name="amenities" value={filters.amenities} onChange={handleFilterChange} placeholder="e.g. WiFi, TV, Balcony" className="w-full rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary max-w-xs" />
          <div className="flex gap-3 ml-auto">
            <button type="button" onClick={checkAvailability} disabled={!filters.checkInDate || !filters.checkOutDate} className="ci-btn-ghost">Check Availability</button>
            <button type="button" onClick={handleClearFilters} className="ci-btn-ghost">Clear Filters</button>
          </div>
        </div>
      </form>

      {error && <div className="ci-error">{error}</div>}
      {successMessage && <div className="ci-success">{successMessage}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <p className="ci-label text-on-surface-muted mb-4">Available Rooms ({rooms.length})</p>
          {loading ? (
            <Loader />
          ) : rooms.length === 0 ? (
            <div className="ci-card p-10 text-center text-on-surface-muted">
              <p>No rooms found matching your criteria.</p>
              <p className="text-body-sm mt-1">Try adjusting your filters or check back later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {rooms.map((room) => {
                const id = room._id || room.id;
                const selected = (selectedRoom?._id || selectedRoom?.id) === id;
                return (
                  <article key={id} className={`bg-surface border rounded shadow-md overflow-hidden flex flex-col ${selected ? 'border-primary ring-1 ring-primary' : 'border-outline'}`}>
                    <img src={getRoomImage(room)} alt={`Room ${room.code}`} className="w-full h-48 object-cover" />
                    <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="ci-label text-on-surface-muted">Room {room.code} • {room.type}</span>
                          <StatusChip status={room.status} />
                        </div>
                        <h2 className="font-headline text-headline-md text-on-surface capitalize">{room.type} Room</h2>
                        <p className="text-body-sm text-on-surface-muted mt-1">Max {room.maxGuests} guests</p>
                      </div>
                      {room.amenities?.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 text-on-surface-muted pt-1">
                          {room.amenities.slice(0, 4).map((a) => (
                            <span key={a} title={a} className="inline-flex items-center gap-1 text-body-sm">
                              <span className="material-symbols-outlined">{AMENITY_ICONS[a.toLowerCase()] || 'check_circle'}</span>
                              {a}
                            </span>
                          ))}
                          {room.amenities.length > 4 && <span className="text-body-sm">+{room.amenities.length - 4} more</span>}
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-3 border-t border-outline">
                        <span className="font-headline text-headline-md text-on-surface tabular-nums">
                          {formatCurrency(room.pricePerNight)}<span className="text-body-sm text-on-surface-muted font-normal">/night</span>
                        </span>
                        <button type="button" onClick={() => { setSelectedRoom(room); setGuests(1); }} disabled={room.status !== 'available'} className="ci-btn-sm">
                          {room.status === 'available' ? (selected ? 'Selected' : 'Book') : 'Not Available'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 bg-surface border border-outline rounded shadow-lg p-6 space-y-5 lg:sticky lg:top-6">
          <div className="border-b border-outline pb-4">
            <span className="ci-label text-primary">Booking Summary</span>
            <h2 className="font-headline text-headline-md text-on-surface mt-1 capitalize">
              {selectedRoom ? `${selectedRoom.type} Room (${selectedRoom.code})` : 'Select a room'}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {field('Check-In', <input type="date" name="checkInDate" value={filters.checkInDate} onChange={handleFilterChange} min={today} className="w-full rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />)}
            {field('Check-Out', <input type="date" name="checkOutDate" value={filters.checkOutDate} onChange={handleFilterChange} min={filters.checkInDate || today} className="w-full rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />)}
          </div>
          {field('Guests', (
            <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="w-full rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
              {Array.from({ length: selectedRoom?.maxGuests || 1 }, (_, i) => (
                <option key={i + 1} value={i + 1}>{i + 1} {i ? 'Guests' : 'Guest'}</option>
              ))}
            </select>
          ))}
          {isWalkIn && (
            <div className="space-y-4 border-t border-outline pt-4">
              <p className="ci-label text-primary">Walk-in guest</p>
              {field('Guest Email', <input type="email" value={walkInGuest.guestEmail} onChange={(e) => setWalkInGuest({ ...walkInGuest, guestEmail: e.target.value })} placeholder="guest@example.com" className="w-full rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />)}
              {field('Guest Name (new guests)', <input type="text" value={walkInGuest.guestName} onChange={(e) => setWalkInGuest({ ...walkInGuest, guestName: e.target.value })} placeholder="Full name" className="w-full rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />)}
              <p className="text-body-sm text-on-surface-muted">An existing guest is found by email. A new guest gets an account and can set a password with Forgot Password.</p>
            </div>
          )}
          <div className="bg-surface-subtle rounded p-4 space-y-2 border border-outline">
            <div className="flex items-center justify-between text-body-sm text-on-surface-muted">
              <span>{nights} {nights === 1 ? 'night' : 'nights'} × {formatCurrency(selectedRoom?.pricePerNight || 0)}</span>
              <span className="tabular-nums text-on-surface">{formatCurrency(nights * (selectedRoom?.pricePerNight || 0))}</span>
            </div>
            {hotelSettings.defaultTaxRate > 0 && (
              <div className="flex items-center justify-between text-body-sm text-on-surface-muted">
                <span>Tax ({hotelSettings.defaultTaxRate}%)</span>
                <span className="tabular-nums text-on-surface">{formatCurrency(Math.round(nights * (selectedRoom?.pricePerNight || 0) * hotelSettings.defaultTaxRate) / 100)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-outline">
              <span className="font-headline text-title-sm uppercase">Estimated Total</span>
              <span className="font-headline text-headline-md text-primary tabular-nums">{formatCurrency(nights * (selectedRoom?.pricePerNight || 0) * (1 + hotelSettings.defaultTaxRate / 100))}</span>
            </div>
            <p className="text-body-sm text-on-surface-muted">Check-in from {hotelSettings.defaultCheckInTime} • Check-out by {hotelSettings.defaultCheckOutTime}</p>
          </div>
          <button
            type="button"
            onClick={() => handleBookRoom(selectedRoom._id || selectedRoom.id)}
            disabled={!selectedRoom || !!bookingRoomId || (isWalkIn && !walkInGuest.guestEmail.trim())}
            className="ci-btn w-full"
          >
            {bookingRoomId ? 'Booking...' : isWalkIn ? 'Book for Guest' : 'Confirm Booking'}
          </button>
        </aside>
      </div>
    </PageShell>
  );
};

export default CustomerRoomsSearchPage;

