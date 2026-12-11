/**
 * @fileoverview Stay card component to display booking details
 * @module components/StayCard
 */

import React from 'react';
import formatCurrency, { hotelSettings } from '../utils/formatCurrency';
import { Modal, InfoRow, StatusChip } from './PageShell';

const StayCard = ({ booking, onClose }) => {
  if (!booking) return null;

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const section = (title, rows) => (
    <section>
      <h3 className="font-headline text-title-sm uppercase text-primary mb-2">{title}</h3>
      {rows}
    </section>
  );

  return (
    <Modal title="Stay Card" onClose={onClose}>
      <div className="space-y-6">
        {section('Booking Information', <>
          <InfoRow label="Booking ID">{(booking._id || booking.id).toString().slice(-8).toUpperCase()}</InfoRow>
          <InfoRow label="Status"><StatusChip status={booking.status} /></InfoRow>
        </>)}
        {section('Guest Information', <>
          <InfoRow label="Name">{booking.guest?.name || 'N/A'}</InfoRow>
          <InfoRow label="Email">{booking.guest?.email || 'N/A'}</InfoRow>
        </>)}
        {section('Room Information', <>
          <InfoRow label="Room Code">{booking.room?.code || 'N/A'}</InfoRow>
          <InfoRow label="Room Type"><span className="capitalize">{booking.room?.type || 'N/A'}</span></InfoRow>
          {booking.room?.amenities?.length > 0 && <InfoRow label="Amenities">{booking.room.amenities.join(', ')}</InfoRow>}
        </>)}
        {section('Stay Details', <>
          <InfoRow label="Check-in">{formatDate(booking.checkInDate)}, from {hotelSettings.defaultCheckInTime}</InfoRow>
          <InfoRow label="Check-out">{formatDate(booking.checkOutDate)}, by {hotelSettings.defaultCheckOutTime}</InfoRow>
          <InfoRow label="Nights">{booking.totalNights}</InfoRow>
          <InfoRow label="Guests">{booking.numberOfGuests || 1}</InfoRow>
          <InfoRow label="Total Amount"><span className="font-headline text-primary">{formatCurrency(booking.totalAmount)}</span></InfoRow>
        </>)}
      </div>
    </Modal>
  );
};

export default StayCard;
