/**
 * BusinessInfo model
 * Represents the business information for invoices and receipts
 */
export class BusinessInfo {
  constructor(
    name,
    address,
    phone,
    email,
    website,
    taxNumber,
    logo, // Base64 encoded image
    additionalInfo = {}
  ) {
    this.name = name;
    this.address = address;
    this.phone = phone;
    this.email = email;
    this.website = website || '';
    this.taxNumber = taxNumber || '';
    this.logo = logo || null;
    this.additionalInfo = additionalInfo;
  }

  /**
   * Create a default business info object
   * @returns {BusinessInfo} Default business info
   */
  static createDefault() {
    return new BusinessInfo(
      'My Business',
      'Business Address',
      '+123456789',
      'business@example.com',
      '',
      '',
      null,
      {}
    );
  }
}
