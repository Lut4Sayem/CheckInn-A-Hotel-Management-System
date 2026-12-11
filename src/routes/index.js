/**
 * @fileoverview Route exports and main router configuration
 * @module routes
 */

import express from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import { getPublicSettings } from '../controllers/adminController.js';
import { subscribe } from '../controllers/newsletterController.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import dashboardRoutes from './dashboardRoutes.js';
import roomRoutes from './roomRoutes.js';
import serviceRoutes from './serviceRoutes.js';
import bookingRoutes from './bookingRoutes.js';
import billingRoutes from './billingRoutes.js';
import reportsRoutes from './reportsRoutes.js';
import feedbackRoutes from './feedbackRoutes.js';
import adminRoutes from './adminRoutes.js';
import staffRoutes from './staffRoutes.js';
import customerRoutes from './customerRoutes.js';
import serviceUsageRoutes from './serviceUsageRoutes.js';

const router = express.Router();

// Health check route
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    data: {
      timestamp: new Date().toISOString(),
    },
  });
});

// Authentication routes
// Hotel-wide display settings (currency, tax, check-in/out times) for every visitor
router.get('/settings/public', getPublicSettings);

// Newsletter signup from the home page footer (public, so rate limited)
router.post('/newsletter', rateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 10 }), subscribe);

router.use('/auth', authRoutes);

// User routes
router.use('/users', userRoutes);

// Dashboard routes
router.use('/', dashboardRoutes);

// Room routes
router.use('/rooms', roomRoutes);

// Service routes
router.use('/services', serviceRoutes);

// Booking routes
router.use('/bookings', bookingRoutes);

// Billing routes
router.use('/billing', billingRoutes);
//router.use('/payments', paymentRoutes);

// Admin routes
router.use('/admin', adminRoutes);

// Admin reports routes
router.use('/admin/reports', reportsRoutes);

// Staff routes
router.use('/staff', staffRoutes);

// Customer routes
router.use('/customer', customerRoutes);

// Feedback routes
router.use('/feedback', feedbackRoutes);

// Service usage routes
router.use('/service-usage', serviceUsageRoutes);

export default router;