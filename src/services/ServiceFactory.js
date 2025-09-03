import { ProductService } from './ProductService';
import { ApiProductService } from './ApiProductService';
import { ExchangeRateService } from './ExchangeRateService';
import { ApiExchangeRateService } from './ApiExchangeRateService';
import { ApiCustomerService } from './ApiCustomerService';
import { ApiInvoiceService } from './ApiInvoiceService';
import { ApiBusinessInfoService } from './ApiBusinessInfoService';
import { ApiSettingsService } from './ApiSettingsService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import logger from '../utils/logger';

// Storage key for service mode preference
const SERVICE_MODE_KEY = '@pharmaRate:serviceMode';

// Service modes
export const SERVICE_MODES = {
  LOCAL: 'local',
  API: 'api'
};

/**
 * Factory for creating and managing service instances
 */
export class ServiceFactory {
  static currentMode = null;
  
  /**
   * Initialize the service factory
   * @returns {Promise<string>} Current service mode
   */
  static async initialize() {
    try {
      // Get stored mode preference
      const storedMode = await AsyncStorage.getItem(SERVICE_MODE_KEY);
      this.currentMode = storedMode || SERVICE_MODES.API; // Default to API mode
      
      logger.info('ServiceFactory initialized', { mode: this.currentMode });
      return this.currentMode;
    } catch (error) {
      logger.error('Error initializing ServiceFactory', { error: error.message });
      this.currentMode = SERVICE_MODES.API; // Default to API mode
      return this.currentMode;
    }
  }
  
  /**
   * Set the current service mode
   * @param {string} mode - Service mode (local or api)
   * @returns {Promise<boolean>} Success status
   */
  static async setMode(mode) {
    try {
      if (!Object.values(SERVICE_MODES).includes(mode)) {
        throw new Error(`Invalid service mode: ${mode}`);
      }
      
      this.currentMode = mode;
      await AsyncStorage.setItem(SERVICE_MODE_KEY, mode);
      
      logger.info('Service mode changed', { mode });
      return true;
    } catch (error) {
      logger.error('Error setting service mode', { error: error.message, mode });
      return false;
    }
  }
  
  /**
   * Get the current service mode
   * @returns {string} Current service mode
   */
  static getMode() {
    return this.currentMode || SERVICE_MODES.API;
  }
  
  /**
   * Get the product service
   * @returns {Object} Product service instance
   */
  static getProductService() {
    return this.currentMode === SERVICE_MODES.LOCAL ? ProductService : ApiProductService;
  }
  
  /**
   * Get the exchange rate service
   * @returns {Object} Exchange rate service instance
   */
  static getExchangeRateService() {
    return this.currentMode === SERVICE_MODES.LOCAL ? ExchangeRateService : ApiExchangeRateService;
  }
  
  /**
   * Get the customer service
   * @returns {Object} Customer service instance
   */
  static getCustomerService() {
    return ApiCustomerService; // Only API version available
  }
  
  /**
   * Get the invoice service
   * @returns {Object} Invoice service instance
   */
  static getInvoiceService() {
    return ApiInvoiceService; // Only API version available
  }
  
  /**
   * Get the business info service
   * @returns {Object} Business info service instance
   */
  static getBusinessInfoService() {
    return ApiBusinessInfoService; // Only API version available
  }
  
  /**
   * Get the settings service
   * @returns {Object} Settings service instance
   */
  static getSettingsService() {
    return ApiSettingsService; // Only API version available
  }
}
