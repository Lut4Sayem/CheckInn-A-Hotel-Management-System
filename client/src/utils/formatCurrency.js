/**
 * @fileoverview Centralized currency formatter and hotel-wide settings for the UI
 */

// Filled from GET /settings/public by loadHotelSettings(); these are the defaults until it answers
export const hotelSettings = {
  currencySymbol: '৳',
  defaultTaxRate: 0,
  defaultCheckInTime: '14:00',
  defaultCheckOutTime: '11:00',
};

export const loadHotelSettings = async (api) => {
  try {
    const response = await api.get('/settings/public');
    Object.assign(hotelSettings, response.data.data.settings);
  } catch {
    // keep defaults; prices still show
  }
};

/**
 * Format a numeric amount with the hotel's currency symbol.
 * Falls back to 0 when amount is falsy/invalid.
 *
 * @param {number|string} amount
 * @returns {string}
 */
export const formatCurrency = (amount) => {
  const numericAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;

  return `${hotelSettings.currencySymbol}${numericAmount.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
};

export default formatCurrency;
