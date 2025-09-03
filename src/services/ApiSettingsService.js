import apiService from './api';
import logger from '../utils/logger';

/**
 * Service for managing user settings using the server API
 */
export class ApiSettingsService {
  /**
   * Get user settings
   * @returns {Promise<Object>} Settings object
   */
  static async getSettings() {
    try {
      const response = await apiService.get('/settings');
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to fetch settings');
      }
      
      return response.data;
    } catch (error) {
      logger.error('Error fetching settings', { error: error.message });
      throw error;
    }
  }

  /**
   * Update user settings
   * @param {Object} settingsData - Updated settings data
   * @returns {Promise<Object>} Updated settings
   */
  static async updateSettings(settingsData) {
    try {
      const response = await apiService.put('/settings', settingsData);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to update settings');
      }
      
      return response.data;
    } catch (error) {
      logger.error('Error updating settings', { error: error.message });
      throw error;
    }
  }

  /**
   * Get language preference
   * @returns {Promise<string>} Language code
   */
  static async getLanguage() {
    try {
      const settings = await this.getSettings();
      return settings.language || 'en';
    } catch (error) {
      logger.error('Error getting language setting', { error: error.message });
      return 'en'; // Default to English
    }
  }

  /**
   * Set language preference
   * @param {string} language - Language code
   * @returns {Promise<boolean>} Success status
   */
  static async setLanguage(language) {
    try {
      await this.updateSettings({ language });
      return true;
    } catch (error) {
      logger.error('Error setting language', { error: error.message, language });
      return false;
    }
  }

  /**
   * Get dark mode preference
   * @returns {Promise<boolean>} Dark mode enabled status
   */
  static async getDarkMode() {
    try {
      const settings = await this.getSettings();
      return settings.darkMode || false;
    } catch (error) {
      logger.error('Error getting dark mode setting', { error: error.message });
      return false; // Default to light mode
    }
  }

  /**
   * Set dark mode preference
   * @param {boolean} enabled - Dark mode enabled status
   * @returns {Promise<boolean>} Success status
   */
  static async setDarkMode(enabled) {
    try {
      await this.updateSettings({ darkMode: enabled });
      return true;
    } catch (error) {
      logger.error('Error setting dark mode', { error: error.message, enabled });
      return false;
    }
  }

  /**
   * Get onboarding completion status
   * @returns {Promise<boolean>} Onboarding complete status
   */
  static async getOnboardingComplete() {
    try {
      const settings = await this.getSettings();
      return settings.onboardingComplete || false;
    } catch (error) {
      logger.error('Error getting onboarding status', { error: error.message });
      return false; // Default to not completed
    }
  }

  /**
   * Set onboarding completion status
   * @param {boolean} complete - Onboarding complete status
   * @returns {Promise<boolean>} Success status
   */
  static async setOnboardingComplete(complete) {
    try {
      await this.updateSettings({ onboardingComplete: complete });
      return true;
    } catch (error) {
      logger.error('Error setting onboarding status', { error: error.message, complete });
      return false;
    }
  }
}
