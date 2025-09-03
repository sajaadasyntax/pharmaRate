import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { formatCurrency, formatDate } from './formatters';

/**
 * Generates an HTML representation of an invoice
 * @param {Object} invoice - The invoice data
 * @param {Object} customer - The customer data
 * @param {Object} businessInfo - The business information
 * @returns {string} HTML string representation of the invoice
 */
export const generateInvoiceHTML = (invoice, customer, businessInfo) => {
  if (!invoice || !customer || !businessInfo) {
    return '<p>Missing invoice data</p>';
  }

  // Format the invoice items as an HTML table
  const itemsHtml = invoice.items.map((item, index) => {
    const rowClass = index % 2 === 0 ? 'even-row' : 'odd-row';
    return `
      <tr class="${rowClass}">
        <td class="item-name">${item.name}</td>
        <td class="quantity">${item.quantity}</td>
        <td class="price">${formatCurrency(item.originalPriceSdg, 'SDG')}</td>
        <td class="total">${formatCurrency(item.originalPriceSdg * item.quantity, 'SDG')}</td>
      </tr>
    `;
  }).join('');

  // Get status color
  const getStatusColor = () => {
    switch (invoice.status) {
      case 'delivered':
        return '#4caf50';
      case 'cancelled':
        return '#f44336';
      case 'issued':
      default:
        return '#2196F3';
    }
  };
  
  // Get payment status color
  const getPaymentStatusColor = () => {
    switch (invoice.paymentStatus) {
      case 'paid':
        return '#4caf50';
      case 'partial':
        return '#ff9800';
      case 'unpaid':
      default:
        return '#f44336';
    }
  };

  // Create HTML content
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Invoice #${invoice.id.substring(0, 8)}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          color: #333;
          margin: 0;
          padding: 20px;
          background-color: #fff;
        }
        .container {
          max-width: 800px;
          margin: 0 auto;
          background-color: #fff;
          border-radius: 10px;
          box-shadow: 0 2px 5px rgba(0,0,0,0.1);
          padding: 20px;
        }
        .header {
          margin-bottom: 20px;
          border-bottom: 2px solid #f0f0f0;
          padding-bottom: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .business-info {
          text-align: center;
          margin-bottom: 15px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .business-logo {
          max-width: 150px;
          max-height: 150px;
          margin-bottom: 15px;
          border-radius: 8px;
        }
        .business-name {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 5px;
          color: #333;
        }
        .business-details {
          font-size: 14px;
          color: #555;
          margin-bottom: 3px;
        }
        .invoice-info {
          width: 100%;
          text-align: center;
          background-color: #f8f9fa;
          padding: 15px;
          border-radius: 8px;
          border-left: 4px solid #3498db;
        }
        .invoice-title {
          font-size: 28px;
          font-weight: bold;
          margin-bottom: 5px;
          color: #3498db;
        }
        .invoice-id {
          font-size: 16px;
          margin-bottom: 5px;
        }
        .invoice-date {
          font-size: 14px;
          margin-bottom: 10px;
          color: #555;
        }
        .status-badge {
          display: inline-block;
          padding: 5px 15px;
          border-radius: 20px;
          margin-bottom: 5px;
          color: white;
          font-weight: bold;
          min-width: 80px;
          text-align: center;
        }
        .customer-section {
          margin-bottom: 20px;
          padding: 15px;
          background-color: #f8f9fa;
          border-radius: 8px;
          border-left: 4px solid #3498db;
        }
        .section-title {
          font-size: 16px;
          font-weight: bold;
          margin-bottom: 10px;
          color: #3498db;
          text-transform: uppercase;
        }
        .customer-name {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        .customer-detail {
          font-size: 14px;
          margin-bottom: 3px;
          color: #555;
        }
        .items-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
          border-radius: 8px;
          overflow: hidden;
        }
        .items-table th {
          background-color: #3498db;
          color: white;
          padding: 12px;
          font-weight: bold;
          text-align: center;
        }
        .items-table td {
          padding: 10px;
          border-bottom: 1px solid #f0f0f0;
          text-align: center;
        }
        .even-row {
          background-color: #f8f9fa;
        }
        .item-name {
          text-align: left;
        }
        .quantity, .price {
          text-align: center;
        }
        .total {
          text-align: center;
          font-weight: bold;
          color: #3498db;
        }
        .summary {
          width: 100%;
          margin-bottom: 20px;
          background-color: #f8f9fa;
          border-radius: 8px;
          padding: 15px;
          border-top: 3px solid #3498db;
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #f0f0f0;
        }
        .summary-label {
          font-weight: bold;
          color: #555;
        }
        .summary-value {
          font-weight: bold;
        }
        .profit {
          color: #4caf50;
        }
        .loss {
          color: #f44336;
        }
        .notes {
          margin-bottom: 20px;
          padding: 15px;
          background-color: #f8f9fa;
          border-radius: 8px;
          border-left: 4px solid #f39c12;
        }
        .notes-title {
          font-size: 16px;
          font-weight: bold;
          margin-bottom: 5px;
          color: #f39c12;
          text-transform: uppercase;
        }
        .notes-text {
          font-size: 14px;
          color: #555;
          line-height: 20px;
        }
        .footer {
          border-top: 2px solid #f0f0f0;
          padding-top: 20px;
          text-align: center;
          margin-top: 10px;
        }
        .payment-instructions {
          font-size: 14px;
          margin-bottom: 10px;
          color: #555;
        }
        .footer-text {
          font-size: 12px;
          color: #777;
          margin-bottom: 10px;
        }
        .thank-you {
          font-size: 18px;
          font-weight: bold;
          color: #3498db;
          margin-top: 10px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <div class="business-info">
            ${businessInfo.logo ? `<img src="${businessInfo.logo}" class="business-logo" alt="${businessInfo.name} Logo" />` : ''}
            <div class="business-name">${businessInfo.name}</div>
            <div class="business-details">${businessInfo.address}</div>
            <div class="business-details">${businessInfo.phone} | ${businessInfo.email}</div>
            ${businessInfo.website ? `<div class="business-details">${businessInfo.website}</div>` : ''}
          </div>
          <div class="invoice-info">
            <div class="invoice-title">INVOICE</div>
            <div class="invoice-id">#${invoice.id.substring(0, 8)}</div>
            <div class="invoice-date">Date: ${formatDate(invoice.date)}</div>
            <div class="status-badge" style="background-color: ${getStatusColor()}">${invoice.status}</div>
            <div class="status-badge" style="background-color: ${getPaymentStatusColor()}">${invoice.paymentStatus}</div>
          </div>
        </div>

        <!-- Customer Info -->
        <div class="customer-section">
          <div class="section-title">Bill To</div>
          <div class="customer-name">${customer.name}</div>
          <div class="customer-detail">${customer.phone}</div>
          ${customer.email ? `<div class="customer-detail">${customer.email}</div>` : ''}
          ${customer.address ? `<div class="customer-detail">${customer.address}</div>` : ''}
        </div>

        <!-- Items Table -->
        <table class="items-table">
          <thead>
            <tr>
              <th style="width: 40%;">Item</th>
              <th style="width: 15%;">Quantity</th>
              <th style="width: 20%;">Price (SDG)</th>
              <th style="width: 25%;">Total (SDG)</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <!-- Summary -->
        <div class="summary">
          <div class="summary-row">
            <span class="summary-label">Subtotal (SDG):</span>
            <span class="summary-value">${formatCurrency(invoice.totalOriginalSdg, 'SDG')}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Total (USD):</span>
            <span class="summary-value">${formatCurrency(invoice.totalUsd, 'USD')}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Current Value (SDG):</span>
            <span class="summary-value">${formatCurrency(invoice.totalCurrentSdg, 'SDG')}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Profit/Loss:</span>
            <span class="summary-value ${invoice.profitLoss > 0 ? 'profit' : 'loss'}">
              ${formatCurrency(invoice.profitLoss, 'SDG')}
            </span>
          </div>
        </div>

        <!-- Notes -->
        ${invoice.notes ? `
        <div class="notes">
          <div class="notes-title">Notes</div>
          <div class="notes-text">${invoice.notes}</div>
        </div>
        ` : ''}

        <!-- Footer -->
        <div class="footer">
          ${businessInfo.additionalInfo?.paymentInstructions ? `
          <div class="payment-instructions">${businessInfo.additionalInfo.paymentInstructions}</div>
          ` : ''}
          ${businessInfo.additionalInfo?.invoiceFooter ? `
          <div class="footer-text">${businessInfo.additionalInfo.invoiceFooter}</div>
          ` : ''}
          <div class="thank-you">Thank You!</div>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Generates a PDF from an invoice and returns the file URI
 * @param {Object} invoice - The invoice data
 * @param {Object} customer - The customer data
 * @param {Object} businessInfo - The business information
 * @returns {Promise<string>} URI to the generated PDF file
 */
export const generateInvoicePDF = async (invoice, customer, businessInfo) => {
  try {
    const htmlContent = generateInvoiceHTML(invoice, customer, businessInfo);
    
    // Generate PDF using expo-print
    const { uri } = await Print.printToFileAsync({
      html: htmlContent,
      base64: false,
    });
    
    // Create a file in the app's documents directory
    const fileName = `Invoice_${invoice.id.substring(0, 8)}.pdf`;
    const fileUri = FileSystem.documentDirectory + fileName;
    
    // Copy the temporary file to a more permanent location
    await FileSystem.copyAsync({
      from: uri,
      to: fileUri
    });
    
    return fileUri;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};

/**
 * Shares a PDF file using the device's share functionality
 * @param {string} fileUri - URI to the PDF file
 * @param {string} title - Title for the share dialog (not used in expo-sharing)
 * @returns {Promise<void>}
 */
export const sharePDF = async (fileUri, title = 'Share Invoice') => {
  try {
    // Check if sharing is available
    const isAvailable = await Sharing.isAvailableAsync();
    
    if (isAvailable) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/pdf',
        dialogTitle: title,
        UTI: 'com.adobe.pdf' // For iOS
      });
    } else {
      throw new Error('Sharing is not available on this device');
    }
  } catch (error) {
    console.error('Error sharing PDF:', error);
    throw error;
  }
};
