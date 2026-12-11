/**
 * @fileoverview Utility functions for room images
 * @module utils/roomImages
 */

/**
 * Get room image URL based on room type and code
 * @param {Object} room - Room object
 * @param {string} room.type - Room type (single, double, suite)
 * @param {string} room.code - Room code
 * @param {string} room.image - Custom image URL (if provided)
 * @returns {string} Image URL
 */
export const getRoomImage = (room) => {
  // If room has a custom image, use it
  if (room.image) {
    return room.image;
  }

  // If room has images array, use first image
  if (room.images && room.images.length > 0) {
    return room.images[0];
  }

  // Local photos in public/images, one per room type
  const images = { single: '/images/single-room.jpg', double: '/images/double-room.jpg', suite: '/images/executive-suite.jpg' };
  return images[room.type?.toLowerCase()] || images.single;
};

/**
 * Get room description based on type
 * @param {string} type - Room type
 * @returns {string} Description
 */
export const getRoomDescription = (type) => {
  const descriptions = {
    single: 'Cozy and comfortable single room perfect for solo travelers. Features modern amenities and a peaceful atmosphere.',
    double: 'Spacious double room ideal for couples or small families. Includes premium amenities and elegant furnishings.',
    suite: 'Luxurious suite with premium features and extra space. Perfect for an indulgent stay with top-tier amenities.',
  };
  
  return descriptions[type?.toLowerCase()] || descriptions.single;
};

