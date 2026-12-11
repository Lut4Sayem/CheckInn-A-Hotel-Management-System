/**
 * @fileoverview Authentication routes
 * @module routes/authRoutes
 */

import express from 'express';
import { rateLimiter } from '../middleware/rateLimiter.js';
import {
  register,
  login,
  demoLogin,
  logout,
  refreshToken,
  requestPasswordReset,
  resetPassword,
} from '../controllers/authController.js';

const router = express.Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
const authLimiter = rateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 20 });

router.post('/register', authLimiter, register);

/**
 * @route POST /api/auth/login
 * @desc Login user
 * @access Public
 */
router.post('/login', authLimiter, login);
router.post('/demo-login', authLimiter, demoLogin);

/**
 * @route POST /api/auth/logout
 * @desc Logout user
 * @access Public
 */
router.post('/logout', logout);

/**
 * @route POST /api/auth/refresh-token
 * @desc Refresh access token
 * @access Public
 */
router.post('/refresh-token', refreshToken);

/**
 * @route POST /api/auth/request-password-reset
 * @desc Request password reset
 * @access Public
 */
router.post('/request-password-reset', authLimiter, requestPasswordReset);

/**
 * @route POST /api/auth/reset-password
 * @desc Reset password using token
 * @access Public
 */
router.post('/reset-password', resetPassword);

export default router;

