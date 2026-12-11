/**
 * @fileoverview Newsletter subscriber (email from the home page footer form)
 * @module models/Subscriber
 */

import mongoose from 'mongoose';

const subscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/, 'Please provide a valid email address'],
    },
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model('Subscriber', subscriberSchema);
