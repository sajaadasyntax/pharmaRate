import { StorageService } from '../services/StorageService';
import { ApiProductService } from '../services/ApiProductService';
import { ApiExchangeRateService } from '../services/ApiExchangeRateService';
import { ApiCustomerService } from '../services/ApiCustomerService';
import { ApiInvoiceService } from '../services/ApiInvoiceService';
import { ApiBusinessInfoService } from '../services/ApiBusinessInfoService';
import logger from './logger';

/**
 * Utility for migrating data from local storage to server
 */
export class DataMigration {
  /**
   * Migrate all data from local storage to server
   * @returns {Promise<Object>} Migration results
   */
  static async migrateAllData() {
    try {
      logger.info('Starting data migration from local storage to server');
      
      const results = {
        exchangeRates: await this.migrateExchangeRates(),
        products: await this.migrateProducts(),
        customers: await this.migrateCustomers(),
        businessInfo: await this.migrateBusinessInfo(),
        invoices: await this.migrateInvoices(),
      };
      
      logger.info('Data migration completed', { results });
      return {
        success: true,
        results
      };
    } catch (error) {
      logger.error('Data migration failed', { error: error.message, stack: error.stack });
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  /**
   * Migrate exchange rates from local storage to server
   * @returns {Promise<Object>} Migration results
   */
  static async migrateExchangeRates() {
    try {
      logger.info('Migrating exchange rates');
      const localRates = await StorageService.getExchangeRates();
      
      if (!localRates || localRates.length === 0) {
        logger.info('No exchange rates to migrate');
        return { migrated: 0, total: 0 };
      }
      
      let migratedCount = 0;
      
      // Sort rates by date (oldest first)
      localRates.sort((a, b) => a.date - b.date);
      
      // Migrate each rate
      for (const rate of localRates) {
        try {
          await ApiExchangeRateService.addNewRate(rate.rate);
          migratedCount++;
        } catch (error) {
          logger.error('Error migrating exchange rate', { 
            error: error.message, 
            rate: rate.rate, 
            date: rate.date 
          });
        }
      }
      
      logger.info('Exchange rates migration completed', { 
        migrated: migratedCount, 
        total: localRates.length 
      });
      
      return {
        migrated: migratedCount,
        total: localRates.length
      };
    } catch (error) {
      logger.error('Exchange rates migration failed', { error: error.message });
      throw error;
    }
  }
  
  /**
   * Migrate products from local storage to server
   * @returns {Promise<Object>} Migration results
   */
  static async migrateProducts() {
    try {
      logger.info('Migrating products');
      const localProducts = await StorageService.getProducts();
      
      if (!localProducts || localProducts.length === 0) {
        logger.info('No products to migrate');
        return { migrated: 0, total: 0 };
      }
      
      let migratedCount = 0;
      
      // Migrate each product
      for (const product of localProducts) {
        try {
          await ApiProductService.addProduct({
            name: product.name,
            description: product.description,
            quantity: product.quantity,
            remaining: product.remaining,
            priceSdg: product.priceSdg,
            priceUsd: product.priceUsd,
            purchaseDate: product.purchaseDate,
            exchangeRate: product.exchangeRate
          });
          migratedCount++;
        } catch (error) {
          logger.error('Error migrating product', { 
            error: error.message, 
            productId: product.id,
            productName: product.name
          });
        }
      }
      
      logger.info('Products migration completed', { 
        migrated: migratedCount, 
        total: localProducts.length 
      });
      
      return {
        migrated: migratedCount,
        total: localProducts.length
      };
    } catch (error) {
      logger.error('Products migration failed', { error: error.message });
      throw error;
    }
  }
  
  /**
   * Migrate customers from local storage to server
   * @returns {Promise<Object>} Migration results
   */
  static async migrateCustomers() {
    try {
      logger.info('Migrating customers');
      const localCustomers = await StorageService.getCustomers();
      
      if (!localCustomers || localCustomers.length === 0) {
        logger.info('No customers to migrate');
        return { migrated: 0, total: 0 };
      }
      
      let migratedCount = 0;
      const customerIdMap = {}; // Map old IDs to new IDs
      
      // Migrate each customer
      for (const customer of localCustomers) {
        try {
          const newCustomer = await ApiCustomerService.createCustomer({
            name: customer.name,
            phone: customer.phone,
            email: customer.email,
            address: customer.address,
            notes: customer.notes
          });
          
          customerIdMap[customer.id] = newCustomer.id;
          migratedCount++;
        } catch (error) {
          logger.error('Error migrating customer', { 
            error: error.message, 
            customerId: customer.id,
            customerName: customer.name
          });
        }
      }
      
      logger.info('Customers migration completed', { 
        migrated: migratedCount, 
        total: localCustomers.length 
      });
      
      // Store customer ID mapping for invoice migration
      this.customerIdMap = customerIdMap;
      
      return {
        migrated: migratedCount,
        total: localCustomers.length
      };
    } catch (error) {
      logger.error('Customers migration failed', { error: error.message });
      throw error;
    }
  }
  
  /**
   * Migrate business info from local storage to server
   * @returns {Promise<Object>} Migration results
   */
  static async migrateBusinessInfo() {
    try {
      logger.info('Migrating business info');
      const localInfo = await StorageService.getBusinessInfo();
      
      if (!localInfo) {
        logger.info('No business info to migrate');
        return { migrated: 0, total: 0 };
      }
      
      try {
        await ApiBusinessInfoService.updateBusinessInfo({
          name: localInfo.name,
          address: localInfo.address,
          phone: localInfo.phone,
          email: localInfo.email,
          website: localInfo.website,
          taxNumber: localInfo.taxNumber,
          logo: localInfo.logo,
          additionalInfo: localInfo.additionalInfo
        });
        
        logger.info('Business info migration completed');
        return { migrated: 1, total: 1 };
      } catch (error) {
        logger.error('Error migrating business info', { error: error.message });
        return { migrated: 0, total: 1 };
      }
    } catch (error) {
      logger.error('Business info migration failed', { error: error.message });
      throw error;
    }
  }
  
  /**
   * Migrate invoices from local storage to server
   * @returns {Promise<Object>} Migration results
   */
  static async migrateInvoices() {
    try {
      logger.info('Migrating invoices');
      const localInvoices = await StorageService.getInvoices();
      
      if (!localInvoices || localInvoices.length === 0) {
        logger.info('No invoices to migrate');
        return { migrated: 0, total: 0 };
      }
      
      // Get customer ID mapping
      const customerIdMap = this.customerIdMap || {};
      if (Object.keys(customerIdMap).length === 0) {
        logger.warn('No customer ID mapping available for invoice migration');
      }
      
      let migratedCount = 0;
      
      // Get all products for reference
      const apiProducts = await ApiProductService.getAllProducts();
      const productMap = {};
      apiProducts.forEach(product => {
        productMap[product.name] = product.id;
      });
      
      // Get latest exchange rate
      const latestRate = await ApiExchangeRateService.getLatestRate();
      if (!latestRate) {
        throw new Error('No exchange rate available for invoice migration');
      }
      
      // Migrate each invoice
      for (const invoice of localInvoices) {
        try {
          // Map old customer ID to new customer ID
          const newCustomerId = customerIdMap[invoice.customerId] || invoice.customerId;
          
          // Prepare items with product IDs
          const items = invoice.items.map(item => ({
            productId: productMap[item.name] || item.productId,
            quantity: item.quantity,
            currentExchangeRate: latestRate.rate
          }));
          
          await ApiInvoiceService.createInvoice({
            customerId: newCustomerId,
            items,
            date: invoice.date,
            status: invoice.status,
            paymentStatus: invoice.paymentStatus,
            notes: invoice.notes
          });
          
          migratedCount++;
        } catch (error) {
          logger.error('Error migrating invoice', { 
            error: error.message, 
            invoiceId: invoice.id,
            customerId: invoice.customerId
          });
        }
      }
      
      logger.info('Invoices migration completed', { 
        migrated: migratedCount, 
        total: localInvoices.length 
      });
      
      return {
        migrated: migratedCount,
        total: localInvoices.length
      };
    } catch (error) {
      logger.error('Invoices migration failed', { error: error.message });
      throw error;
    }
  }
}
