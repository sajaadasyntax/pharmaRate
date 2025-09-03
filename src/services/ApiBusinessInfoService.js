import apiService from './api';
import { BusinessInfo } from '../models/BusinessInfo';
import logger from '../utils/logger';

/**
 * Service for managing business information using the server API
 */
export class ApiBusinessInfoService {
  /**
   * Get the business information
   * @returns {Promise<BusinessInfo>} Business info object
   */
  static async getBusinessInfo() {
    try {
      const response = await apiService.get('/business-info');
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to fetch business info');
      }
      
      const info = response.data;
      return new BusinessInfo(
        info.name,
        info.address,
        info.phone,
        info.email,
        info.website,
        info.taxNumber,
        info.logo,
        info.additionalInfo
      );
    } catch (error) {
      logger.error('Error fetching business info', { error: error.message });
      throw error;
    }
  }

  /**
   * Update business information
   * @param {Object} businessData - Updated business data
   * @returns {Promise<BusinessInfo>} Updated business info
   */
  static async updateBusinessInfo(businessData) {
    try {
      const response = await apiService.put('/business-info', businessData);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to update business info');
      }
      
      const info = response.data;
      return new BusinessInfo(
        info.name,
        info.address,
        info.phone,
        info.email,
        info.website,
        info.taxNumber,
        info.logo,
        info.additionalInfo
      );
    } catch (error) {
      logger.error('Error updating business info', { error: error.message });
      throw error;
    }
  }
}
