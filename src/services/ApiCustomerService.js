import apiService from './api';
import { Customer } from '../models/Customer';
import logger from '../utils/logger';

/**
 * Service for managing customers using the server API
 */
export class ApiCustomerService {
  /**
   * Get all customers
   * @returns {Promise<Customer[]>} Array of all customers
   */
  static async getAllCustomers() {
    try {
      const response = await apiService.get('/customers');
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to fetch customers');
      }
      
      // Convert API response to Customer objects
      return response.data.map(customer => new Customer(
        customer.id,
        customer.name,
        customer.phone,
        customer.email,
        customer.address,
        customer.notes,
        customer.Invoices ? customer.Invoices.map(invoice => invoice.id) : []
      ));
    } catch (error) {
      logger.error('Error fetching customers', { error: error.message });
      throw error;
    }
  }

  /**
   * Get a customer by ID
   * @param {string} customerId - ID of the customer
   * @returns {Promise<Customer>} Customer object
   */
  static async getCustomer(customerId) {
    try {
      const response = await apiService.get(`/customers/${customerId}`);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to fetch customer');
      }
      
      const customer = response.data;
      return new Customer(
        customer.id,
        customer.name,
        customer.phone,
        customer.email,
        customer.address,
        customer.notes,
        customer.Invoices ? customer.Invoices.map(invoice => invoice.id) : []
      );
    } catch (error) {
      logger.error('Error fetching customer', { error: error.message, customerId });
      throw error;
    }
  }

  /**
   * Create a new customer
   * @param {Object} customerData - Customer data
   * @returns {Promise<Customer>} Created customer
   */
  static async createCustomer(customerData) {
    try {
      const response = await apiService.post('/customers', customerData);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to create customer');
      }
      
      const customer = response.data;
      return new Customer(
        customer.id,
        customer.name,
        customer.phone,
        customer.email,
        customer.address,
        customer.notes,
        []
      );
    } catch (error) {
      logger.error('Error creating customer', { error: error.message, customerData });
      throw error;
    }
  }

  /**
   * Update a customer
   * @param {string} customerId - ID of the customer
   * @param {Object} customerData - Updated customer data
   * @returns {Promise<Customer>} Updated customer
   */
  static async updateCustomer(customerId, customerData) {
    try {
      const response = await apiService.put(`/customers/${customerId}`, customerData);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to update customer');
      }
      
      const customer = response.data;
      return new Customer(
        customer.id,
        customer.name,
        customer.phone,
        customer.email,
        customer.address,
        customer.notes,
        customer.Invoices ? customer.Invoices.map(invoice => invoice.id) : []
      );
    } catch (error) {
      logger.error('Error updating customer', { error: error.message, customerId });
      throw error;
    }
  }

  /**
   * Delete a customer
   * @param {string} customerId - ID of the customer
   * @returns {Promise<boolean>} Success status
   */
  static async deleteCustomer(customerId) {
    try {
      const response = await apiService.delete(`/customers/${customerId}`);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to delete customer');
      }
      
      return true;
    } catch (error) {
      logger.error('Error deleting customer', { error: error.message, customerId });
      throw error;
    }
  }

  /**
   * Search for customers by name or phone
   * @param {string} query - Search query
   * @returns {Promise<Customer[]>} Array of matching customers
   */
  static async searchCustomers(query) {
    try {
      if (!query || query.trim() === '') {
        return await this.getAllCustomers();
      }
      
      const customers = await this.getAllCustomers();
      const lowerQuery = query.toLowerCase();
      
      return customers.filter(customer => 
        customer.name.toLowerCase().includes(lowerQuery) || 
        customer.phone.includes(query)
      );
    } catch (error) {
      logger.error('Error searching customers', { error: error.message, query });
      throw error;
    }
  }
}
