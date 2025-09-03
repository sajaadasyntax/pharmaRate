/**
 * Invoice model
 * Represents an invoice for product withdrawals
 */
export class Invoice {
  constructor(
    id,
    customerId,
    items,
    date = new Date(),
    status = 'issued',
    paymentStatus = 'unpaid',
    notes = ''
  ) {
    this.id = id;
    this.customerId = customerId;
    this.items = items; // Array of { productId, name, quantity, priceUsd, priceSdg, originalPriceSdg, currentPriceSdg }
    this.date = date;
    this.status = status; // 'issued', 'delivered', 'cancelled'
    this.paymentStatus = paymentStatus; // 'unpaid', 'partial', 'paid'
    this.notes = notes;
    this.createdAt = new Date();
    this.updatedAt = new Date();
    
    // Calculate totals
    this.calculateTotals();
  }

  /**
   * Calculate invoice totals
   */
  calculateTotals() {
    this.totalUsd = 0;
    this.totalOriginalSdg = 0;
    this.totalCurrentSdg = 0;
    this.profitLoss = 0;
    
    this.items.forEach(item => {
      this.totalUsd += item.priceUsd * item.quantity;
      this.totalOriginalSdg += item.originalPriceSdg * item.quantity;
      this.totalCurrentSdg += item.currentPriceSdg * item.quantity;
    });
    
    this.profitLoss = this.totalCurrentSdg - this.totalOriginalSdg;
  }

  /**
   * Update payment status
   * @param {string} status - New payment status
   */
  updatePaymentStatus(status) {
    if (['unpaid', 'partial', 'paid'].includes(status)) {
      this.paymentStatus = status;
      this.updatedAt = new Date();
    }
  }

  /**
   * Update invoice status
   * @param {string} status - New invoice status
   */
  updateStatus(status) {
    if (['issued', 'delivered', 'cancelled'].includes(status)) {
      this.status = status;
      this.updatedAt = new Date();
    }
  }

  /**
   * Add notes to the invoice
   * @param {string} notes - Notes to add
   */
  addNotes(notes) {
    this.notes += notes ? `\n${notes}` : '';
    this.updatedAt = new Date();
  }
}
