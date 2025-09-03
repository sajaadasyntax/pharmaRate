/**
 * ExchangeRate model
 * Represents the exchange rate between SDG and USD on a specific date
 */
export class ExchangeRate {
  constructor(id, date, rate) {
    this.id = id;
    this.date = date; // Date object
    this.rate = rate; // SDG to USD rate (how many SDG for 1 USD)
  }

  // Convert SDG to USD
  convertSdgToUsd(amountSdg) {
    return amountSdg / this.rate;
  }

  // Convert USD to SDG
  convertUsdToSdg(amountUsd) {
    return amountUsd * this.rate;
  }

  // Format the date as YYYY-MM-DD
  getFormattedDate() {
    return this.date.toISOString().split('T')[0];
  }

  // Static method to create an exchange rate for today
  static createForToday(rate) {
    return new ExchangeRate(
      Date.now().toString(),
      new Date(),
      rate
    );
  }
}
