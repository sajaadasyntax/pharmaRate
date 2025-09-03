import apiService from './api';
import { Product } from '../models/Product';
import { ExchangeRateService } from './ExchangeRateService';
import logger from '../utils/logger';

/**
 * Service for managing products using the server API
 */
export class ApiProductService {
  /**
   * Get all products
   * @returns {Promise<Product[]>} Array of all products
   */
  static async getAllProducts() {
    try {
      const response = await apiService.get('/products');
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to fetch products');
      }
      
      // Convert API response to Product objects
      return response.data.map(product => new Product(
        product.id,
        product.name,
        product.description,
        product.quantity,
        product.priceSdg,
        product.priceUsd,
        new Date(product.purchaseDate),
        product.exchangeRate
      ));
    } catch (error) {
      logger.error('Error fetching products', { error: error.message });
      throw error;
    }
  }

  /**
   * Get a single product by ID
   * @param {string} productId - ID of the product
   * @returns {Promise<Product>} Product object
   */
  static async getProduct(productId) {
    try {
      const response = await apiService.get(`/products/${productId}`);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to fetch product');
      }
      
      const product = response.data;
      return new Product(
        product.id,
        product.name,
        product.description,
        product.quantity,
        product.priceSdg,
        product.priceUsd,
        new Date(product.purchaseDate),
        product.exchangeRate
      );
    } catch (error) {
      logger.error('Error fetching product', { error: error.message, productId });
      throw error;
    }
  }

  /**
   * Add a new product
   * @param {Object} productData - Product data
   * @returns {Promise<Product>} Created product
   */
  static async addProduct(productData) {
    try {
      // Get the latest exchange rate if not provided
      if (!productData.exchangeRate) {
        const latestRate = await ExchangeRateService.getLatestRate();
        if (!latestRate) {
          throw new Error('No exchange rate available. Please add an exchange rate first.');
        }
        productData.exchangeRate = latestRate.rate;
        
        // Calculate USD price if not provided
        if (!productData.priceUsd && productData.priceSdg) {
          productData.priceUsd = latestRate.convertSdgToUsd(productData.priceSdg);
        }
      }
      
      const response = await apiService.post('/products', productData);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to create product');
      }
      
      const product = response.data;
      return new Product(
        product.id,
        product.name,
        product.description,
        product.quantity,
        product.priceSdg,
        product.priceUsd,
        new Date(product.purchaseDate),
        product.exchangeRate
      );
    } catch (error) {
      logger.error('Error creating product', { error: error.message, productData });
      throw error;
    }
  }

  /**
   * Add a batch of products
   * @param {Array} products - Array of product data objects
   * @param {Date} purchaseDate - Date of purchase
   * @returns {Promise<Product[]>} Array of created products
   */
  static async addProductBatch(products, purchaseDate = new Date()) {
    try {
      // Get the latest exchange rate
      const latestRate = await ExchangeRateService.getLatestRate();
      if (!latestRate) {
        throw new Error('No exchange rate available. Please add an exchange rate first.');
      }

      const createdProducts = [];
      
      // Create each product
      for (const productData of products) {
        // Calculate USD price based on SDG price and current exchange rate
        const priceUsd = latestRate.convertSdgToUsd(productData.priceSdg);
        
        const product = await this.addProduct({
          name: productData.name,
          description: productData.description || '',
          quantity: productData.quantity,
          priceSdg: productData.priceSdg,
          priceUsd: priceUsd,
          purchaseDate: purchaseDate,
          exchangeRate: latestRate.rate
        });
        
        createdProducts.push(product);
      }
      
      return createdProducts;
    } catch (error) {
      logger.error('Error adding product batch', { error: error.message });
      throw error;
    }
  }

  /**
   * Update a product
   * @param {string} productId - ID of the product
   * @param {Object} productData - Updated product data
   * @returns {Promise<Product>} Updated product
   */
  static async updateProduct(productId, productData) {
    try {
      const response = await apiService.put(`/products/${productId}`, productData);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to update product');
      }
      
      const product = response.data;
      return new Product(
        product.id,
        product.name,
        product.description,
        product.quantity,
        product.priceSdg,
        product.priceUsd,
        new Date(product.purchaseDate),
        product.exchangeRate
      );
    } catch (error) {
      logger.error('Error updating product', { error: error.message, productId });
      throw error;
    }
  }

  /**
   * Delete a product
   * @param {string} productId - ID of the product
   * @returns {Promise<boolean>} Success status
   */
  static async deleteProduct(productId) {
    try {
      const response = await apiService.delete(`/products/${productId}`);
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to delete product');
      }
      
      return true;
    } catch (error) {
      logger.error('Error deleting product', { error: error.message, productId });
      throw error;
    }
  }

  /**
   * Withdraw product quantity
   * @param {string} productId - ID of the product to withdraw
   * @param {number} quantity - Quantity to withdraw
   * @returns {Promise<Object>} Withdrawal information
   */
  static async withdrawProduct(productId, quantity) {
    try {
      // Get the latest exchange rate
      const latestRate = await ExchangeRateService.getLatestRate();
      if (!latestRate) {
        throw new Error('No exchange rate available. Please add an exchange rate first.');
      }
      
      const response = await apiService.post(`/products/${productId}/withdraw`, {
        quantity,
        currentExchangeRate: latestRate.rate
      });
      
      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to withdraw product');
      }
      
      return response.data;
    } catch (error) {
      logger.error('Error withdrawing product', { error: error.message, productId, quantity });
      throw error;
    }
  }

  /**
   * Get products with remaining quantity
   * @returns {Promise<Product[]>} Array of products with remaining quantity > 0
   */
  static async getAvailableProducts() {
    const products = await this.getAllProducts();
    return products.filter(product => product.remaining > 0);
  }

  /**
   * Get total inventory value in USD and SDG
   * @returns {Promise<Object>} Inventory value information
   */
  static async getInventoryValue() {
    try {
      const products = await this.getAvailableProducts();
      const latestRate = await ExchangeRateService.getLatestRate();
      
      if (products.length === 0 || !latestRate) {
        return {
          totalUsd: 0,
          totalOriginalSdg: 0,
          totalCurrentSdg: 0,
          profitLoss: 0
        };
      }
      
      let totalUsd = 0;
      let totalOriginalSdg = 0;
      let totalCurrentSdg = 0;
      
      products.forEach(product => {
        const productUsdValue = product.priceUsd * product.remaining;
        totalUsd += productUsdValue;
        totalOriginalSdg += product.priceSdg * product.remaining;
        totalCurrentSdg += productUsdValue * latestRate.rate;
      });
      
      return {
        totalUsd,
        totalOriginalSdg,
        totalCurrentSdg,
        profitLoss: totalCurrentSdg - totalOriginalSdg
      };
    } catch (error) {
      logger.error('Error calculating inventory value', { error: error.message });
      throw error;
    }
  }
}
