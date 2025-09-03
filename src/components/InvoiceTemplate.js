import React from 'react';
import { View, StyleSheet, Text, Image } from 'react-native';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useLanguage } from '../localization/LanguageContext';

/**
 * Invoice template component for rendering invoices
 * @param {Object} props - Component props
 * @param {Object} props.invoice - Invoice data
 * @param {Object} props.customer - Customer data
 * @param {Object} props.businessInfo - Business information
 * @param {boolean} props.printMode - Whether the invoice is being rendered for printing
 * @returns {React.ReactNode} Invoice template component
 */
export default function InvoiceTemplate({ invoice, customer, businessInfo, printMode = false }) {
  const { t, language, isRTL } = useLanguage();
  
  if (!invoice || !customer || !businessInfo) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{t('missing_invoice_data')}</Text>
      </View>
    );
  }

  // Calculate totals
  const totalUsd = invoice.totalUsd;
  const totalOriginalSdg = invoice.totalOriginalSdg;
  const totalCurrentSdg = invoice.totalCurrentSdg;
  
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

  const layoutDirection = isRTL ? 'row-reverse' : 'row';
  const textAlign = isRTL ? 'right' : 'left';
  const marginSide = isRTL ? { marginLeft: 15 } : { marginRight: 15 };
  const borderSide = isRTL ? { borderRightWidth: 4, borderRightColor: '#3498db', borderLeftWidth: 0 } : 
                            { borderLeftWidth: 4, borderLeftColor: '#3498db', borderRightWidth: 0 };

  return (
    <View style={[styles.container, printMode && styles.printContainer, isRTL && styles.rtlContainer]}>
      {/* Header */}
      <View style={[styles.header, { flexDirection: layoutDirection }]}>
        <View style={[styles.businessInfo, { flexDirection: layoutDirection }]}>
          {businessInfo.logo ? (
            <Image source={{ uri: businessInfo.logo }} style={[styles.logo, marginSide]} />
          ) : null}
          <View style={[styles.businessDetails, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
            <Text style={[styles.businessName, { textAlign }]}>{businessInfo.name}</Text>
            <Text style={[styles.businessAddress, { textAlign }]}>{businessInfo.address}</Text>
            <Text style={[styles.businessContact, { textAlign }]}>
              {businessInfo.phone} | {businessInfo.email}
            </Text>
            {businessInfo.website ? (
              <Text style={[styles.businessWebsite, { textAlign }]}>{businessInfo.website}</Text>
            ) : null}
          </View>
        </View>
        <View style={[styles.invoiceInfo, borderSide, { alignItems: isRTL ? 'flex-start' : 'flex-end' }]}>
          <Text style={[styles.invoiceTitle, { textAlign }]}>{t('invoice')}</Text>
          <Text style={[styles.invoiceId, { textAlign }]}>#{invoice.id.substring(0, 8)}</Text>
          <Text style={[styles.invoiceDate, { textAlign }]}>
            {t('date')}: {formatDate(invoice.date)}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
            <Text style={styles.statusText}>{t(invoice.status)}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getPaymentStatusColor() }]}>
            <Text style={styles.statusText}>{t(invoice.paymentStatus)}</Text>
          </View>
        </View>
      </View>

      {/* Customer Info */}
      <View style={[styles.customerSection, borderSide]}>
        <Text style={[styles.sectionTitle, { textAlign }]}>{t('bill_to')}</Text>
        <Text style={[styles.customerName, { textAlign }]}>{customer.name}</Text>
        <Text style={[styles.customerDetail, { textAlign }]}>{customer.phone}</Text>
        {customer.email ? <Text style={[styles.customerDetail, { textAlign }]}>{customer.email}</Text> : null}
        {customer.address ? <Text style={[styles.customerDetail, { textAlign }]}>{customer.address}</Text> : null}
      </View>

      {/* Items Table */}
      <View style={styles.itemsTable}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderCell, styles.itemNameHeader]}>{t('item')}</Text>
          <Text style={[styles.tableHeaderCell, styles.quantityHeader]}>{t('quantity')}</Text>
          <Text style={[styles.tableHeaderCell, styles.priceHeader]}>{t('price_sdg')}</Text>
          <Text style={[styles.tableHeaderCell, styles.totalHeader]}>{t('total_sdg')}</Text>
        </View>
        
        {invoice.items.map((item, index) => (
          <View key={index} style={[styles.tableRow, index % 2 === 0 && styles.evenRow, { flexDirection: layoutDirection }]}>
            <Text style={[styles.tableCell, styles.itemNameCell, { textAlign: 'center' }]}>{item.name}</Text>
            <Text style={[styles.tableCell, styles.quantityCell, { textAlign: 'center' }]}>{item.quantity}</Text>
            <Text style={[styles.tableCell, styles.priceCell, { textAlign: 'center' }]}>
              {formatCurrency(item.originalPriceSdg, 'SDG')}
            </Text>
            <Text style={[styles.tableCell, styles.totalCell, { textAlign: 'center' }]}>
              {formatCurrency(item.originalPriceSdg * item.quantity, 'SDG')}
            </Text>
          </View>
        ))}
      </View>

      {/* Summary */}
      <View style={[styles.summary, { alignSelf: 'center' }]}>
        <View style={[styles.summaryRow, { flexDirection: layoutDirection }]}>
          <Text style={[styles.summaryLabel, { textAlign }]}>{t('subtotal_sdg')}:</Text>
          <Text style={[styles.summaryValue, { textAlign }]}>
            {formatCurrency(totalOriginalSdg, 'SDG')}
          </Text>
        </View>
        <View style={[styles.summaryRow, { flexDirection: layoutDirection }]}>
          <Text style={[styles.summaryLabel, { textAlign }]}>{t('total_usd')}:</Text>
          <Text style={[styles.summaryValue, { textAlign }]}>
            {formatCurrency(totalUsd, 'USD')}
          </Text>
        </View>
        <View style={[styles.summaryRow, { flexDirection: layoutDirection }]}>
          <Text style={[styles.summaryLabel, { textAlign }]}>{t('current_value_sdg')}:</Text>
          <Text style={[styles.summaryValue, { textAlign }]}>
            {formatCurrency(totalCurrentSdg, 'SDG')}
          </Text>
        </View>
        <View style={[styles.summaryRow, { flexDirection: layoutDirection }]}>
          <Text style={[styles.summaryLabel, { textAlign }]}>{t('profit_loss')}:</Text>
          <Text style={[
            styles.summaryValue,
            invoice.profitLoss > 0 ? styles.profit : styles.loss,
            { textAlign }
          ]}>
            {formatCurrency(invoice.profitLoss, 'SDG')}
          </Text>
        </View>
      </View>

      {/* Notes */}
      {invoice.notes ? (
        <View style={[styles.notes, borderSide]}>
          <Text style={[styles.notesTitle, { textAlign }]}>{t('notes')}</Text>
          <Text style={[styles.notesText, { textAlign }]}>{invoice.notes}</Text>
        </View>
      ) : null}

      {/* Footer */}
      <View style={styles.footer}>
        {businessInfo.additionalInfo?.paymentInstructions ? (
          <Text style={[styles.paymentInstructions, { textAlign: 'center' }]}>
            {businessInfo.additionalInfo.paymentInstructions}
          </Text>
        ) : null}
        {businessInfo.additionalInfo?.invoiceFooter ? (
          <Text style={[styles.footerText, { textAlign: 'center' }]}>
            {businessInfo.additionalInfo.invoiceFooter}
          </Text>
        ) : null}
        <Text style={[styles.thankYou, { textAlign: 'center' }]}>{t('thank_you')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  printContainer: {
    padding: 40,
  },
  rtlContainer: {
    direction: 'rtl',
    textAlign: 'right',
  },
  header: {
    flexDirection: 'column',
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 15,
  },
  businessInfo: {
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: 15,
  },
  logo: {
    width: 70,
    height: 70,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  businessDetails: {
    width: '100%',
    alignItems: 'center',
  },
  businessName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
    fontFamily: 'System',
    textAlign: 'center',
  },
  businessAddress: {
    fontSize: 12,
    marginBottom: 3,
    color: '#555',
    textAlign: 'center',
  },
  businessContact: {
    fontSize: 12,
    marginBottom: 3,
    color: '#555',
    textAlign: 'center',
  },
  businessWebsite: {
    fontSize: 12,
    color: '#3498db',
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  invoiceInfo: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  invoiceTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#3498db',
    fontFamily: 'System',
    textAlign: 'center',
  },
  invoiceId: {
    fontSize: 14,
    marginBottom: 5,
    color: '#333',
    textAlign: 'center',
  },
  invoiceDate: {
    fontSize: 12,
    marginBottom: 8,
    color: '#555',
    textAlign: 'center',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 15,
    marginBottom: 5,
    alignItems: 'center',
    minWidth: 70,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  customerSection: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#3498db',
    textTransform: 'uppercase',
  },
  customerName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  customerDetail: {
    fontSize: 14,
    marginBottom: 3,
    color: '#555',
  },
  itemsTable: {
    marginBottom: 20,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#3498db',
    padding: 8,
  },
  tableHeaderCell: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  itemNameHeader: {
    flex: 2,
    textAlign: 'center',
  },
  quantityHeader: {
    flex: 1,
    textAlign: 'center',
  },
  priceHeader: {
    flex: 1,
    textAlign: 'center',
  },
  totalHeader: {
    flex: 1,
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  evenRow: {
    backgroundColor: '#f8f9fa',
  },
  tableCell: {
    fontSize: 12,
    color: '#333',
  },
  itemNameCell: {
    flex: 2,
    textAlign: 'center',
  },
  quantityCell: {
    flex: 1,
    textAlign: 'center',
  },
  priceCell: {
    flex: 1,
    textAlign: 'center',
  },
  totalCell: {
    flex: 1,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#3498db',
  },
  summary: {
    alignSelf: 'center',
    width: '100%',
    marginBottom: 20,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 10,
    borderTopWidth: 3,
    borderTopColor: '#3498db',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#555',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  profit: {
    color: '#2ecc71',
  },
  loss: {
    color: '#e74c3c',
  },
  notes: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#f39c12',
  },
  notesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#f39c12',
    textTransform: 'uppercase',
  },
  notesText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  footer: {
    borderTopWidth: 2,
    borderTopColor: '#f0f0f0',
    paddingTop: 20,
    alignItems: 'center',
    marginTop: 10,
  },
  paymentInstructions: {
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'center',
    color: '#555',
    lineHeight: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#777',
    marginBottom: 10,
    textAlign: 'center',
  },
  thankYou: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3498db',
    marginTop: 10,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#e74c3c',
    textAlign: 'center',
  },
});
