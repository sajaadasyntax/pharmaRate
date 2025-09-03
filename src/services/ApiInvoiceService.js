import apiService from './api';
import { Invoice } from '../models/Invoice';
import { ApiExchangeRateService } from './ApiExchangeRateService';
import logger from '../utils/logger';

/**
 * Service for managing invoices using the server API
 */
export class ApiInvoiceService {
  /**
   * Get all invoices
   * @returns {Promise<Invoice[]>} Array of all invoices
   */
  static async getAllInvoices() {
    try {
      const response = await apiService.get('/invoices');
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to fetch invoices');
      }
      
      // Convert API response to Invoice objects
      return response.data.map(invoice => new Invoice(
        invoice.id,
        invoice.customerId,
        invoice.InvoiceItems || [],
        new Date(invoice.date),
        invoice.status,
        invoice.paymentStatus,
        invoice.notes
      ));
    } catch (error) {
      logger.error('Error fetching invoices', { error: error.message });
      throw error;
    }
  }

  /**
   * Get an invoice by ID
   * @param {string} invoiceId - ID of the invoice
   * @returns {Promise<Invoice>} Invoice object
   */
  static async getInvoice(invoiceId) {
    try {
      const response = await apiService.get(`/invoices/${invoiceId}`);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to fetch invoice');
      }
      
      const invoice = response.data;
      return new Invoice(
        invoice.id,
        invoice.customerId,
        invoice.InvoiceItems || [],
        new Date(invoice.date),
        invoice.status,
        invoice.paymentStatus,
        invoice.notes
      );
    } catch (error) {
      logger.error('Error fetching invoice', { error: error.message, invoiceId });
      throw error;
    }
  }

  /**
   * Create a new invoice
   * @param {Object} invoiceData - Invoice data
   * @returns {Promise<Invoice>} Created invoice
   */
  static async createInvoice(invoiceData) {
    try {
      // Get the latest exchange rate for the items if not provided
      const latestRate = await ApiExchangeRateService.getLatestRate();
      if (!latestRate) {
        throw new Error('No exchange rate available. Please add an exchange rate first.');
      }
      
      // Ensure each item has the current exchange rate
      if (invoiceData.items) {
        invoiceData.items = invoiceData.items.map(item => ({
          ...item,
          currentExchangeRate: item.currentExchangeRate || latestRate.rate
        }));
      }
      
      const response = await apiService.post('/invoices', invoiceData);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to create invoice');
      }
      
      const invoice = response.data;
      return new Invoice(
        invoice.id,
        invoice.customerId,
        invoice.InvoiceItems || [],
        new Date(invoice.date),
        invoice.status,
        invoice.paymentStatus,
        invoice.notes
      );
    } catch (error) {
      logger.error('Error creating invoice', { error: error.message, invoiceData });
      throw error;
    }
  }

  /**
   * Update an invoice
   * @param {string} invoiceId - ID of the invoice
   * @param {Object} invoiceData - Updated invoice data
   * @returns {Promise<Invoice>} Updated invoice
   */
  static async updateInvoice(invoiceId, invoiceData) {
    try {
      const response = await apiService.put(`/invoices/${invoiceId}`, invoiceData);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to update invoice');
      }
      
      const invoice = response.data;
      return new Invoice(
        invoice.id,
        invoice.customerId,
        invoice.InvoiceItems || [],
        new Date(invoice.date),
        invoice.status,
        invoice.paymentStatus,
        invoice.notes
      );
    } catch (error) {
      logger.error('Error updating invoice', { error: error.message, invoiceId });
      throw error;
    }
  }

  /**
   * Delete an invoice
   * @param {string} invoiceId - ID of the invoice
   * @returns {Promise<boolean>} Success status
   */
  static async deleteInvoice(invoiceId) {
    try {
      const response = await apiService.delete(`/invoices/${invoiceId}`);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to delete invoice');
      }
      
      return true;
    } catch (error) {
      logger.error('Error deleting invoice', { error: error.message, invoiceId });
      throw error;
    }
  }

  /**
   * Get invoices for a customer
   * @param {string} customerId - ID of the customer
   * @returns {Promise<Invoice[]>} Array of customer's invoices
   */
  static async getCustomerInvoices(customerId) {
    try {
      const allInvoices = await this.getAllInvoices();
      return allInvoices.filter(invoice => invoice.customerId === customerId);
    } catch (error) {
      logger.error('Error fetching customer invoices', { error: error.message, customerId });
      throw error;
    }
  }

  /**
   * Search for invoices
   * @param {Object} filters - Search filters
   * @returns {Promise<Invoice[]>} Array of matching invoices
   */
  static async searchInvoices(filters = {}) {
    try {
      const allInvoices = await this.getAllInvoices();
      
      return allInvoices.filter(invoice => {
        let match = true;
        
        if (filters.customerId && invoice.customerId !== filters.customerId) {
          match = false;
        }
        
        if (filters.status && invoice.status !== filters.status) {
          match = false;
        }
        
        if (filters.paymentStatus && invoice.paymentStatus !== filters.paymentStatus) {
          match = false;
        }
        
        if (filters.startDate && new Date(invoice.date) < new Date(filters.startDate)) {
          match = false;
        }
        
        if (filters.endDate && new Date(invoice.date) > new Date(filters.endDate)) {
          match = false;
        }
        
        return match;
      });
    } catch (error) {
      logger.error('Error searching invoices', { error: error.message, filters });
      throw error;
    }
  }
}
