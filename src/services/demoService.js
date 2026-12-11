/**
 * @fileoverview One-click demo accounts for portfolio visitors.
 * Demo users are created on first use with a random password (nobody can sign in to them
 * with a password), and their name, email, password, role and status are locked.
 * Turn the feature off with DEMO_MODE=false in .env.
 * @module services/demoService
 */

import crypto from 'crypto';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Feedback from '../models/Feedback.js';
import Service from '../models/Service.js';
import ServiceUsage from '../models/ServiceUsage.js';
import { isRoomAvailable } from '../utils/roomAvailability.js';
import { generateInvoiceNumber } from './billingService.js';

export const DEMO_ACCOUNTS = {
  customer: { name: 'Demo Guest', email: 'guest@demo-checkinn.com' },
  staff: { name: 'Demo Front Desk', email: 'staff@demo-checkinn.com' },
  admin: { name: 'Demo Manager', email: 'admin@demo-checkinn.com' },
};

const DEMO_EMAILS = new Set(Object.values(DEMO_ACCOUNTS).map((a) => a.email));

export const isDemoEnabled = () => process.env.DEMO_MODE !== 'false';

export const isDemoUser = (user) => !!user && DEMO_EMAILS.has(String(user.email).toLowerCase());

/** Find or create the demo account for a role, and repair it if it was changed */
export const getDemoUser = async (role) => {
  const account = DEMO_ACCOUNTS[role];
  if (!account) return null;

  let user = await User.findOne({ email: account.email });
  if (!user) {
    user = await User.create({
      ...account,
      role,
      password: crypto.randomBytes(24).toString('hex'),
    });
  } else if (user.role !== role || !user.isActive || user.name !== account.name) {
    user.role = role;
    user.isActive = true;
    user.name = account.name;
    await user.save();
  }

  if (role === 'customer') {
    await ensureDemoBookings(user);
  }
  return user;
};

const dayOffset = (days) => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
};

const findFreeRoom = async (rooms, checkIn, checkOut) => {
  for (const room of rooms) {
    if (await isRoomAvailable(room._id, checkIn, checkOut)) return room;
  }
  return null;
};

/**
 * Give the demo guest a booking in every state (arriving today, in-house, upcoming, past with
 * a paid bill and feedback), so each role's pages have something to show. The set is rebuilt
 * once a day, which also resets whatever visitors changed in the demo guest's bookings.
 */
const ensureDemoBookings = async (guest) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  if (await Booking.exists({ guest: guest._id, createdAt: { $gte: startOfToday } })) return;

  const oldBookings = await Booking.find({ guest: guest._id });
  const oldIds = oldBookings.map((b) => b._id);
  const occupiedRooms = oldBookings.filter((b) => b.status === 'checked_in').map((b) => b.room);
  await Room.updateMany({ _id: { $in: occupiedRooms }, status: 'booked' }, { status: 'available' });
  await Promise.all([
    Payment.deleteMany({ booking: { $in: oldIds } }),
    ServiceUsage.deleteMany({ booking: { $in: oldIds } }),
    Feedback.deleteMany({ customer: guest._id }),
    Booking.deleteMany({ _id: { $in: oldIds } }),
  ]);

  const rooms = await Room.find({ status: { $ne: 'maintenance' } }).sort({ pricePerNight: 1 });
  if (!rooms.length) return;

  const plan = [
    { status: 'checked_out', from: -10, to: -7, guests: 2 },
    { status: 'checked_in', from: -1, to: 2, guests: 2 },
    { status: 'approved', from: 0, to: 2, guests: 1 },
    { status: 'pending', from: 14, to: 17, guests: 2 },
  ];

  for (const item of plan) {
    const checkInDate = dayOffset(item.from);
    const checkOutDate = dayOffset(item.to);
    const room = await findFreeRoom(rooms, checkInDate, checkOutDate);
    if (!room) continue;

    const totalNights = item.to - item.from;
    const booking = await Booking.create({
      guest: guest._id,
      room: room._id,
      checkInDate,
      checkOutDate,
      totalNights,
      totalAmount: room.pricePerNight * totalNights,
      numberOfGuests: Math.min(item.guests, room.maxGuests),
      status: item.status,
      createdBy: guest._id,
    });

    if (item.status === 'checked_in') {
      await Room.updateOne({ _id: room._id, status: 'available' }, { status: 'booked' });
      const service = await Service.findOne({ isActive: true });
      if (service) {
        await ServiceUsage.create({ booking: booking._id, service: service._id, quantity: 1, amount: service.price });
      }
    }

    if (item.status === 'checked_out') {
      await Payment.create({
        booking: booking._id,
        amount: booking.totalAmount,
        paymentMethod: 'cash',
        status: 'paid',
        invoiceNumber: generateInvoiceNumber(),
        transactionId: `DEMO-${Date.now()}`,
        paidAt: checkOutDate,
      });
      await Feedback.create({
        customer: guest._id,
        booking: booking._id,
        rating: 5,
        comment: 'Lovely room, friendly front desk and a great breakfast. Would stay again.',
        responseFromStaff: 'Thank you for staying with us. We hope to welcome you back soon!',
      });
    }
  }
};
