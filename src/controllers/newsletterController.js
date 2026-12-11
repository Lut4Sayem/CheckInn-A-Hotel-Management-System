/**
 * @fileoverview Newsletter signup
 * @module controllers/newsletterController
 */

import Subscriber from '../models/Subscriber.js';
import { successResponse, errorResponse } from '../utils/ApiResponse.js';

export const subscribe = async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json(errorResponse('Please enter your email address', null, 400));
    }

    // Upsert so signing up twice is not an error
    await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true, runValidators: true });

    res.status(200).json(successResponse('Thanks! You are subscribed to our newsletter.', null, 200));
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json(errorResponse('Please enter a valid email address', null, 400));
    }
    next(error);
  }
};
