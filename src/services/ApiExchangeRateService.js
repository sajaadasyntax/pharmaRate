import apiService from './api';
import { ExchangeRate } from '../models/ExchangeRate';
import logger from '../utils/logger';

/**
 * Service for managing exchange rates using the server API
 */
export class ApiExchangeRateService {
  /**
   * Get the latest exchange rate
   * @returns {Promise<ExchangeRate|null>} The latest exchange rate or null if none exists
   */
  static async getLatestRate() {
    try {
      const response = await apiService.get('/exchange-rates/latest');
      
      if (!response.ok) {
        if (response.status === 404) {
          // No exchange rates found
          return null;
        }
        throw new Error(response.data.message || 'Failed to fetch latest exchange rate');
      }
      
      const rate = response.data;
      return new ExchangeRate(
        rate.id,
        new Date(rate.date),
        rate.rate
      );
    } catch (error) {
      logger.error('Error fetching latest exchange rate', { error: error.message });
      return null;
    }
  }

  /**
   * Get all exchange rates
   * @returns {Promise<ExchangeRate[]>} Array of all exchange rates
   */
  static async getAllRates() {
    try {
      const response = await apiService.get('/exchange-rates');
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to fetch exchange rates');
      }
      
      // Convert API response to ExchangeRate objects
      return response.data.map(rate => new ExchangeRate(
        rate.id,
        new Date(rate.date),
        rate.rate
      ));
    } catch (error) {
      logger.error('Error fetching exchange rates', { error: error.message });
      throw error;
    }
  }

  /**
   * Add a new exchange rate
   * @param {number} rate - The exchange rate value (SDG to 1 USD)
   * @returns {Promise<ExchangeRate>} The created exchange rate
   */
  static async addNewRate(rate) {
    try {
      const response = await apiService.post('/exchange-rates', {
        rate,
        date: new Date()
      });
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to create exchange rate');
      }
      
      const createdRate = response.data;
      return new ExchangeRate(
        createdRate.id,
        new Date(createdRate.date),
        createdRate.rate
      );
    } catch (error) {
      logger.error('Error creating exchange rate', { error: error.message, rate });
      throw error;
    }
  }
  
  /**
   * Delete an exchange rate - not used in single rate mode
   * @param {string} rateId - The ID of the exchange rate to delete
   * @returns {Promise<boolean>} Success status
   */
  static async deleteRate(rateId) {
    try {
      throw new Error("Cannot delete the exchange rate in single rate mode");
    } catch (error) {
      logger.error('Error deleting exchange rate', { error: error.message, rateId });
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
