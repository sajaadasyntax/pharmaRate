/**
 * Product model
 * Represents a product in the inventory with price tracking in both SDG and USD
 */
export class Product {
  constructor(id, name, description, quantity, priceSdg, priceUsd, purchaseDate, exchangeRate) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.quantity = quantity;
    this.priceSdg = priceSdg;
    this.priceUsd = priceUsd;
    this.purchaseDate = purchaseDate;
    this.exchangeRate = exchangeRate;
    this.remaining = quantity; // Track remaining quantity after withdrawals
  }

  // Calculate current value in SDG based on today's exchange rate
  getCurrentValueSdg(currentExchangeRate) {
    return this.priceUsd * currentExchangeRate * this.remaining;
  }

  // Withdraw a specific quantity
  withdraw(quantity, currentExchangeRate) {
    if (quantity > this.remaining) {
      throw new Error(`Cannot withdraw ${quantity} units. Only ${this.remaining} remaining.`);
    }
    
    const withdrawnQuantity = quantity;
    const originalPriceSdg = this.priceSdg * withdrawnQuantity;
    const currentPriceSdg = this.priceUsd * currentExchangeRate * withdrawnQuantity;
    
    this.remaining -= withdrawnQuantity;
    
    return {
      product: this,
      withdrawnQuantity,
      originalPriceSdg,
      currentPriceSdg,
      priceDifference: currentPriceSdg - originalPriceSdg,
      exchangeRateAtPurchase: this.exchangeRate,
      currentExchangeRate
    };
  }
}

/**
 * ProductBatch model
 * Represents a group of products added on the same date with the same exchange rate
 */
export class ProductBatch {
  constructor(id, products, purchaseDate, exchangeRate) {
    this.id = id;
    this.products = products || [];
    this.purchaseDate = purchaseDate;
    this.exchangeRate = exchangeRate;
  }

  addProduct(product) {
    this.products.push(product);
  }

  getTotalValueUsd() {
    return this.products.reduce((total, product) => 
      total + (product.priceUsd * product.remaining), 0);
  }

  getTotalValueSdg() {
    return this.products.reduce((total, product) => 
      total + (product.priceSdg * product.remaining), 0);
  }

  getCurrentTotalValueSdg(currentExchangeRate) {
    return this.products.reduce((total, product) => 
      total + product.getCurrentValueSdg(currentExchangeRate), 0);
  }
}
