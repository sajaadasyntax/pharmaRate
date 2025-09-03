import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, ProductBatch } from '../models/Product';
import { ExchangeRate } from '../models/ExchangeRate';
import { BusinessInfo } from '../models/BusinessInfo';
import { Customer } from '../models/Customer';
import { Invoice } from '../models/Invoice';

// Storage keys
const STORAGE_KEYS = {
  PRODUCTS: '@PharmaRate:products',
  PRODUCT_BATCHES: '@PharmaRate:productBatches',
  EXCHANGE_RATES: '@PharmaRate:exchangeRates',
  BUSINESS_INFO: '@PharmaRate:businessInfo',
  CUSTOMERS: '@PharmaRate:customers',
  INVOICES: '@PharmaRate:invoices',
};

/**
 * Service for handling data persistence using AsyncStorage
 */
export class StorageService {
  // Save products
  static async saveProducts(products) {
    try {
      const jsonValue = JSON.stringify(products);
      await AsyncStorage.setItem(STORAGE_KEYS.PRODUCTS, jsonValue);
      return true;
    } catch (error) {
      console.error('Error saving products:', error);
      return false;
    }
  }

  // Get all products
  static async getProducts() {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (jsonValue !== null) {
        const productsData = JSON.parse(jsonValue);
        return productsData.map(data => {
          const product = new Product(
            data.id,
            data.name,
            data.description,
            data.quantity,
            data.priceSdg,
            data.priceUsd,
            new Date(data.purchaseDate),
            data.exchangeRate
          );
          product.remaining = data.remaining;
          return product;
        });
      }
      return [];
    } catch (error) {
      console.error('Error getting products:', error);
      return [];
    }
  }

  // Save product batches
  static async saveProductBatches(batches) {
    try {
      const jsonValue = JSON.stringify(batches);
      await AsyncStorage.setItem(STORAGE_KEYS.PRODUCT_BATCHES, jsonValue);
      return true;
    } catch (error) {
      console.error('Error saving product batches:', error);
      return false;
    }
  }

  // Get all product batches
  static async getProductBatches() {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.PRODUCT_BATCHES);
      if (jsonValue !== null) {
        const batchesData = JSON.parse(jsonValue);
        return batchesData.map(data => {
          const products = data.products.map(productData => {
            const product = new Product(
              productData.id,
              productData.name,
              productData.description,
              productData.quantity,
              productData.priceSdg,
              productData.priceUsd,
              new Date(productData.purchaseDate),
              productData.exchangeRate
            );
            product.remaining = productData.remaining;
            return product;
          });
          
          return new ProductBatch(
            data.id,
            products,
            new Date(data.purchaseDate),
            data.exchangeRate
          );
        });
      }
      return [];
    } catch (error) {
      console.error('Error getting product batches:', error);
      return [];
    }
  }

  // Save exchange rates
  static async saveExchangeRates(rates) {
    try {
      const jsonValue = JSON.stringify(rates);
      await AsyncStorage.setItem(STORAGE_KEYS.EXCHANGE_RATES, jsonValue);
      return true;
    } catch (error) {
      console.error('Error saving exchange rates:', error);
      return false;
    }
  }

  // Get all exchange rates
  static async getExchangeRates() {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.EXCHANGE_RATES);
      if (jsonValue !== null) {
        const ratesData = JSON.parse(jsonValue);
        return ratesData.map(data => 
          new ExchangeRate(
            data.id,
            new Date(data.date),
            data.rate
          )
        );
      }
      return [];
    } catch (error) {
      console.error('Error getting exchange rates:', error);
      return [];
    }
  }

  // Get the latest exchange rate
  static async getLatestExchangeRate() {
    try {
      const rates = await this.getExchangeRates();
      if (rates.length === 0) {
        return null;
      }
      
      // Sort by date (newest first)
      rates.sort((a, b) => b.date - a.date);
      return rates[0];
    } catch (error) {
      console.error('Error getting latest exchange rate:', error);
      return null;
    }
  }

  // Add a new exchange rate
  static async addExchangeRate(rate) {
    try {
      const rates = await this.getExchangeRates();
      rates.push(rate);
      return await this.saveExchangeRates(rates);
    } catch (error) {
      console.error('Error adding exchange rate:', error);
      return false;
    }
  }

  // Add a new product batch
  static async addProductBatch(batch) {
    try {
      const batches = await this.getProductBatches();
      batches.push(batch);
      
      // Also add individual products to the products list
      const products = await this.getProducts();
      batch.products.forEach(product => products.push(product));
      
      await this.saveProducts(products);
      return await this.saveProductBatches(batches);
    } catch (error) {
      console.error('Error adding product batch:', error);
      return false;
    }
  }

  // Update a product after withdrawal
  static async updateProduct(updatedProduct) {
    try {
      const products = await this.getProducts();
      const index = products.findIndex(p => p.id === updatedProduct.id);
      
      if (index !== -1) {
        products[index] = updatedProduct;
        await this.saveProducts(products);
        
        // Also update the product in its batch
        const batches = await this.getProductBatches();
        for (const batch of batches) {
          const batchProductIndex = batch.products.findIndex(p => p.id === updatedProduct.id);
          if (batchProductIndex !== -1) {
            batch.products[batchProductIndex] = updatedProduct;
            break;
          }
        }
        
        return await this.saveProductBatches(batches);
      }
      
      return false;
    } catch (error) {
      console.error('Error updating product:', error);
      return false;
    }
  }

  // Clear all data (for testing/reset purposes)
  static async clearAllData() {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.PRODUCTS,
        STORAGE_KEYS.PRODUCT_BATCHES,
        STORAGE_KEYS.EXCHANGE_RATES,
        STORAGE_KEYS.BUSINESS_INFO,
        STORAGE_KEYS.CUSTOMERS,
        STORAGE_KEYS.INVOICES,
      ]);
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  }

  // Business Info methods
  static async getBusinessInfo() {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.BUSINESS_INFO);
      if (jsonValue !== null) {
        const data = JSON.parse(jsonValue);
        return new BusinessInfo(
          data.name,
          data.address,
          data.phone,
          data.email,
          data.website,
          data.taxNumber,
          data.logo,
          data.additionalInfo
        );
      }
      return BusinessInfo.createDefault();
    } catch (error) {
      console.error('Error getting business info:', error);
      return BusinessInfo.createDefault();
    }
  }

  static async saveBusinessInfo(businessInfo) {
    try {
      const jsonValue = JSON.stringify(businessInfo);
      await AsyncStorage.setItem(STORAGE_KEYS.BUSINESS_INFO, jsonValue);
      return true;
    } catch (error) {
      console.error('Error saving business info:', error);
      return false;
    }
  }

  // Customer methods
  static async getCustomers() {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      if (jsonValue !== null) {
        const customersData = JSON.parse(jsonValue);
        return customersData.map(data => 
          new Customer(
            data.id,
            data.name,
            data.phone,
            data.email,
            data.address,
            data.notes,
            data.invoices
          )
        );
      }
      return [];
    } catch (error) {
      console.error('Error getting customers:', error);
      return [];
    }
  }

  static async saveCustomers(customers) {
    try {
      const jsonValue = JSON.stringify(customers);
      await AsyncStorage.setItem(STORAGE_KEYS.CUSTOMERS, jsonValue);
      return true;
    } catch (error) {
      console.error('Error saving customers:', error);
      return false;
    }
  }

  static async addCustomer(customer) {
    try {
      const customers = await this.getCustomers();
      customers.push(customer);
      return await this.saveCustomers(customers);
    } catch (error) {
      console.error('Error adding customer:', error);
      return false;
    }
  }

  static async updateCustomer(updatedCustomer) {
    try {
      const customers = await this.getCustomers();
      const index = customers.findIndex(c => c.id === updatedCustomer.id);
      
      if (index !== -1) {
        customers[index] = updatedCustomer;
        return await this.saveCustomers(customers);
      }
      
      return false;
    } catch (error) {
      console.error('Error updating customer:', error);
      return false;
    }
  }

  static async getCustomerById(id) {
    try {
      const customers = await this.getCustomers();
      return customers.find(c => c.id === id) || null;
    } catch (error) {
      console.error('Error getting customer by ID:', error);
      return null;
    }
  }

  // Invoice methods
  static async getInvoices() {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.INVOICES);
      if (jsonValue !== null) {
        const invoicesData = JSON.parse(jsonValue);
        return invoicesData.map(data => 
          new Invoice(
            data.id,
            data.customerId,
            data.items,
            new Date(data.date),
            data.status,
            data.paymentStatus,
            data.notes
          )
        );
      }
      return [];
    } catch (error) {
      console.error('Error getting invoices:', error);
      return [];
    }
  }

  static async saveInvoices(invoices) {
    try {
      const jsonValue = JSON.stringify(invoices);
      await AsyncStorage.setItem(STORAGE_KEYS.INVOICES, jsonValue);
      return true;
    } catch (error) {
      console.error('Error saving invoices:', error);
      return false;
    }
  }

  static async addInvoice(invoice) {
    try {
      const invoices = await this.getInvoices();
      invoices.push(invoice);
      
      // Update customer with invoice reference
      const customer = await this.getCustomerById(invoice.customerId);
      if (customer) {
        customer.addInvoice(invoice.id);
        await this.updateCustomer(customer);
      }
      
      return await this.saveInvoices(invoices);
    } catch (error) {
      console.error('Error adding invoice:', error);
      return false;
    }
  }

  static async updateInvoice(updatedInvoice) {
    try {
      const invoices = await this.getInvoices();
      const index = invoices.findIndex(i => i.id === updatedInvoice.id);
      
      if (index !== -1) {
        invoices[index] = updatedInvoice;
        return await this.saveInvoices(invoices);
      }
      
      return false;
    } catch (error) {
      console.error('Error updating invoice:', error);
      return false;
    }
  }

  static async getInvoiceById(id) {
    try {
      const invoices = await this.getInvoices();
      return invoices.find(i => i.id === id) || null;
    } catch (error) {
      console.error('Error getting invoice by ID:', error);
      return null;
    }
  }

  static async getInvoicesByCustomerId(customerId) {
    try {
      const invoices = await this.getInvoices();
      return invoices.filter(i => i.customerId === customerId);
    } catch (error) {
      console.error('Error getting invoices by customer ID:', error);
      return [];
    }
  }
}
