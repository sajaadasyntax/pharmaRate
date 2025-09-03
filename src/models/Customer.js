/**
 * Customer model
 * Represents a customer who purchases products
 */
export class Customer {
  constructor(
    id,
    name,
    phone,
    email,
    address,
    notes = '',
    invoices = []
  ) {
    this.id = id;
    this.name = name;
    this.phone = phone;
    this.email = email || '';
    this.address = address || '';
    this.notes = notes;
    this.invoices = invoices; // Array of invoice IDs
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  /**
   * Add an invoice to the customer
   * @param {string} invoiceId - ID of the invoice
   */
  addInvoice(invoiceId) {
    if (!this.invoices.includes(invoiceId)) {
      this.invoices.push(invoiceId);
      this.updatedAt = new Date();
    }
  }

  /**
   * Update customer information
   * @param {Object} data - Customer data to update
   */
  update(data) {
    const fields = ['name', 'phone', 'email', 'address', 'notes'];
    
    fields.forEach(field => {
      if (data[field] !== undefined) {
        this[field] = data[field];
      }
    });
    
    this.updatedAt = new Date();
  }
}
