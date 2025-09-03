import { BusinessInfo } from '../models/BusinessInfo';
import { Customer } from '../models/Customer';
import { Invoice } from '../models/Invoice';
import { StorageService } from './StorageService';

/**
 * Service for managing business information, customers, and invoices
 */
export class BusinessService {
  /**
   * Get business information
   * @returns {Promise<BusinessInfo>} Business information
   */
  static async getBusinessInfo() {
    return await StorageService.getBusinessInfo();
  }

  /**
   * Update business information
   * @param {BusinessInfo} businessInfo - Updated business information
   * @returns {Promise<boolean>} Success status
   */
  static async updateBusinessInfo(businessInfo) {
    return await StorageService.saveBusinessInfo(businessInfo);
  }

  /**
   * Set business logo
   * @param {string} logoBase64 - Base64 encoded logo image
   * @returns {Promise<boolean>} Success status
   */
  static async setBusinessLogo(logoBase64) {
    try {
      const businessInfo = await this.getBusinessInfo();
      businessInfo.logo = logoBase64;
      return await StorageService.saveBusinessInfo(businessInfo);
    } catch (error) {
      console.error('Error setting business logo:', error);
      return false;
    }
  }

  /**
   * Get all customers
   * @returns {Promise<Customer[]>} Array of all customers
   */
  static async getAllCustomers() {
    return await StorageService.getCustomers();
  }

  /**
   * Add a new customer
   * @param {Object} customerData - Customer data
   * @returns {Promise<Customer>} The created customer
   */
  static async addCustomer(customerData) {
    try {
      const customer = new Customer(
        Date.now().toString(),
        customerData.name,
        customerData.phone,
        customerData.email,
        customerData.address,
        customerData.notes,
        []
      );
      
      await StorageService.addCustomer(customer);
      return customer;
    } catch (error) {
      console.error('Error adding customer:', error);
      throw error;
    }
  }

  /**
   * Update a customer
   * @param {string} customerId - ID of the customer to update
   * @param {Object} customerData - Updated customer data
   * @returns {Promise<Customer>} The updated customer
   */
  static async updateCustomer(customerId, customerData) {
    try {
      const customer = await StorageService.getCustomerById(customerId);
      
      if (!customer) {
        throw new Error(`Customer with ID ${customerId} not found.`);
      }
      
      customer.update(customerData);
      await StorageService.updateCustomer(customer);
      
      return customer;
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  }

  /**
   * Get a customer by ID
   * @param {string} customerId - ID of the customer
   * @returns {Promise<Customer|null>} The customer or null if not found
   */
  static async getCustomerById(customerId) {
    return await StorageService.getCustomerById(customerId);
  }

  /**
   * Get all invoices
   * @returns {Promise<Invoice[]>} Array of all invoices
   */
  static async getAllInvoices() {
    return await StorageService.getInvoices();
  }

  /**
   * Get invoices for a specific customer
   * @param {string} customerId - ID of the customer
   * @returns {Promise<Invoice[]>} Array of invoices for the customer
   */
  static async getInvoicesForCustomer(customerId) {
    return await StorageService.getInvoicesByCustomerId(customerId);
  }
  
  /**
   * Get an invoice by ID
   * @param {string} invoiceId - ID of the invoice
   * @returns {Promise<Invoice|null>} The invoice or null if not found
   */
  static async getInvoiceById(invoiceId) {
    return await StorageService.getInvoiceById(invoiceId);
  }

  /**
   * Create a new invoice
   * @param {string} customerId - ID of the customer
   * @param {Array} items - Array of invoice items
   * @param {string} notes - Optional notes
   * @returns {Promise<Invoice>} The created invoice
   */
  static async createInvoice(customerId, items, notes = '') {
    try {
      const customer = await StorageService.getCustomerById(customerId);
      
      if (!customer) {
        throw new Error(`Customer with ID ${customerId} not found.`);
      }
      
      const invoice = new Invoice(
        Date.now().toString(),
        customerId,
        items,
        new Date(),
        'issued',
        'unpaid',
        notes
      );
      
      await StorageService.addInvoice(invoice);
      
      return invoice;
    } catch (error) {
      console.error('Error creating invoice:', error);
      throw error;
    }
  }

  /**
   * Update invoice status
   * @param {string} invoiceId - ID of the invoice
   * @param {string} status - New status
   * @returns {Promise<Invoice>} The updated invoice
   */
  static async updateInvoiceStatus(invoiceId, status) {
    try {
      const invoice = await StorageService.getInvoiceById(invoiceId);
      
      if (!invoice) {
        throw new Error(`Invoice with ID ${invoiceId} not found.`);
      }
      
      invoice.updateStatus(status);
      await StorageService.updateInvoice(invoice);
      
      return invoice;
    } catch (error) {
      console.error('Error updating invoice status:', error);
      throw error;
    }
  }

  /**
   * Update invoice payment status
   * @param {string} invoiceId - ID of the invoice
   * @param {string} paymentStatus - New payment status
   * @returns {Promise<Invoice>} The updated invoice
   */
  static async updateInvoicePaymentStatus(invoiceId, paymentStatus) {
    try {
      const invoice = await StorageService.getInvoiceById(invoiceId);
      
      if (!invoice) {
        throw new Error(`Invoice with ID ${invoiceId} not found.`);
      }
      
      invoice.updatePaymentStatus(paymentStatus);
      await StorageService.updateInvoice(invoice);
      
      return invoice;
    } catch (error) {
      console.error('Error updating invoice payment status:', error);
      throw error;
    }
  }
}
