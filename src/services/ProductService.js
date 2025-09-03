import { Product, ProductBatch } from '../models/Product';
import { StorageService } from './StorageService';
import { ExchangeRateService } from './ExchangeRateService';

/**
 * Service for managing products and product batches
 */
export class ProductService {
  /**
   * Get all products
   * @returns {Promise<Product[]>} Array of all products
   */
  static async getAllProducts() {
    return await StorageService.getProducts();
  }

  /**
   * Get all product batches
   * @returns {Promise<ProductBatch[]>} Array of all product batches
   */
  static async getAllProductBatches() {
    return await StorageService.getProductBatches();
  }

  /**
   * Add a new batch of products
   * @param {Array} products - Array of product data objects
   * @param {Date} purchaseDate - Date of purchase
   * @returns {Promise<boolean>} Success status
   */
  static async addProductBatch(products, purchaseDate = new Date()) {
    try {
      // Get the latest exchange rate
      const latestRate = await ExchangeRateService.getLatestRate();
      if (!latestRate) {
        throw new Error('No exchange rate available. Please add an exchange rate first.');
      }

      // Create a new batch
      const batchId = Date.now().toString();
      const productObjects = products.map(product => {
        // Calculate USD price based on SDG price and current exchange rate
        const priceUsd = latestRate.convertSdgToUsd(product.priceSdg);
        
        return new Product(
          `${batchId}-${product.name.replace(/\s+/g, '-').toLowerCase()}-${Math.random().toString(36).substring(2, 7)}`,
          product.name,
          product.description || '',
          product.quantity,
          product.priceSdg,
          priceUsd,
          purchaseDate,
          latestRate.rate
        );
      });

      const batch = new ProductBatch(
        batchId,
        productObjects,
        purchaseDate,
        latestRate.rate
      );

      return await StorageService.addProductBatch(batch);
    } catch (error) {
      console.error('Error adding product batch:', error);
      throw error;
    }
  }

  /**
   * Withdraw products from inventory
   * @param {string} productId - ID of the product to withdraw
   * @param {number} quantity - Quantity to withdraw
   * @returns {Promise<Object>} Withdrawal information
   */
  static async withdrawProduct(productId, quantity) {
    try {
      // Get the product
      const products = await this.getAllProducts();
      const product = products.find(p => p.id === productId);
      
      if (!product) {
        throw new Error(`Product with ID ${productId} not found.`);
      }
      
      if (product.remaining < quantity) {
        throw new Error(`Cannot withdraw ${quantity} units. Only ${product.remaining} remaining.`);
      }
      
      // Get the latest exchange rate
      const latestRate = await ExchangeRateService.getLatestRate();
      if (!latestRate) {
        throw new Error('No exchange rate available. Please add an exchange rate first.');
      }
      
      // Perform the withdrawal
      const withdrawalInfo = product.withdraw(quantity, latestRate.rate);
      
      // Update the product in storage
      await StorageService.updateProduct(product);
      
      return withdrawalInfo;
    } catch (error) {
      console.error('Error withdrawing product:', error);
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
   * Get product batches with remaining products
   * @returns {Promise<ProductBatch[]>} Array of product batches with remaining products
   */
  static async getAvailableProductBatches() {
    const batches = await this.getAllProductBatches();
    return batches.filter(batch => {
      const hasRemainingProducts = batch.products.some(product => product.remaining > 0);
      return hasRemainingProducts;
    });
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
      console.error('Error calculating inventory value:', error);
      throw error;
    }
  }
}
