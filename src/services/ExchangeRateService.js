import { ExchangeRate } from '../models/ExchangeRate';
import { StorageService } from './StorageService';

/**
 * Service for managing exchange rates and currency conversions
 */
export class ExchangeRateService {
  /**
   * Get the latest exchange rate
   * @returns {Promise<ExchangeRate|null>} The latest exchange rate or null if none exists
   */
  static async getLatestRate() {
    return await StorageService.getLatestExchangeRate();
  }

  /**
   * Get all exchange rates
   * @returns {Promise<ExchangeRate[]>} Array of all exchange rates
   */
  static async getAllRates() {
    return await StorageService.getExchangeRates();
  }

  /**
   * Add a new exchange rate
   * @param {number} rate - The exchange rate value (SDG to 1 USD)
   * @returns {Promise<boolean>} Success status
   */
  static async addNewRate(rate) {
    const newRate = ExchangeRate.createForToday(rate);
    return await StorageService.addExchangeRate(newRate);
  }
  
  /**
   * Delete an exchange rate
   * @param {string} rateId - The ID of the exchange rate to delete
   * @returns {Promise<boolean>} Success status
   */
  static async deleteRate(rateId) {
    try {
      // Get all rates
      const rates = await this.getAllRates();
      
      // Filter out the rate to delete
      const updatedRates = rates.filter(rate => rate.id !== rateId);
      
      // Make sure we're not deleting the only rate
      if (rates.length > 0 && updatedRates.length === 0) {
        throw new Error("Cannot delete the only exchange rate");
      }
      
      // Save the updated rates
      return await StorageService.saveExchangeRates(updatedRates);
    } catch (error) {
      console.error('Error deleting exchange rate:', error);
      throw error;
    }
  }

  /**
   * Convert SDG to USD using the latest exchange rate
   * @param {number} amountSdg - Amount in SDG
   * @returns {Promise<{amount: number, rate: number}|null>} Converted amount and rate used, or null if no rate exists
   */
  static async convertSdgToUsd(amountSdg) {
    const latestRate = await this.getLatestRate();
    if (!latestRate) {
      return null;
    }
    
    return {
      amount: latestRate.convertSdgToUsd(amountSdg),
      rate: latestRate.rate
    };
  }

  /**
   * Convert USD to SDG using the latest exchange rate
   * @param {number} amountUsd - Amount in USD
   * @returns {Promise<{amount: number, rate: number}|null>} Converted amount and rate used, or null if no rate exists
   */
  static async convertUsdToSdg(amountUsd) {
    const latestRate = await this.getLatestRate();
    if (!latestRate) {
      return null;
    }
    
    return {
      amount: latestRate.convertUsdToSdg(amountUsd),
      rate: latestRate.rate
    };
  }

  /**
   * Get the rate for a specific date (finds the closest rate before or on that date)
   * @param {Date} date - The date to get the rate for
   * @returns {Promise<ExchangeRate|null>} The exchange rate or null if none exists
   */
  static async getRateForDate(date) {
    const rates = await this.getAllRates();
    if (rates.length === 0) {
      return null;
    }
    
    // Sort rates by date (newest first)
    rates.sort((a, b) => b.date - a.date);
    
    // Find the closest rate before or on the given date
    for (const rate of rates) {
      if (rate.date <= date) {
        return rate;
      }
    }
    
    // If no rate found before the date, return the oldest rate
    return rates[rates.length - 1];
  }

  /**
   * Calculate profit/loss for a product based on exchange rate changes
   * @param {number} originalPriceUsd - Original price in USD
   * @param {number} originalExchangeRate - Exchange rate at purchase time
   * @param {number} currentExchangeRate - Current exchange rate
   * @returns {Object} Profit/loss information
   */
  static calculateProfitLoss(originalPriceUsd, originalExchangeRate, currentExchangeRate) {
    const originalValueSdg = originalPriceUsd * originalExchangeRate;
    const currentValueSdg = originalPriceUsd * currentExchangeRate;
    const difference = currentValueSdg - originalValueSdg;
    const percentageChange = ((currentValueSdg / originalValueSdg) - 1) * 100;
    
    return {
      originalValueSdg,
      currentValueSdg,
      difference,
      percentageChange,
      isProfit: difference > 0
    };
  }
}
