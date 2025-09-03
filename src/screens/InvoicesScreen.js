import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  ActivityIndicator,
  Searchbar,
  Chip,
  Divider,
  Text,
} from 'react-native-paper';
import { BusinessService } from '../services/BusinessService';
import { useLanguage } from '../localization/LanguageContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import { generateInvoicePDF, sharePDF } from '../utils/pdfGenerator';
import { navigateToInvoiceDetail } from '../utils/NavigationHelper';
import * as FileSystem from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function InvoicesScreen({ navigation }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all', 'issued', 'delivered', 'cancelled'
  const [processingInvoiceId, setProcessingInvoiceId] = useState(null);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadInvoices();
    });
    
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const allInvoices = await BusinessService.getAllInvoices();
      
      // Get customer names for each invoice
      const invoicesWithCustomers = await Promise.all(
        allInvoices.map(async (invoice) => {
          const customer = await BusinessService.getCustomerById(invoice.customerId);
          return {
            ...invoice,
            customerName: customer ? customer.name : t('unknown_customer'),
          };
        })
      );
      
      // Sort by date (newest first)
      invoicesWithCustomers.sort((a, b) => new Date(b.date) - new Date(a.date));
      
      setInvoices(invoicesWithCustomers);
      applyFilters(invoicesWithCustomers, searchQuery, filterMode);
    } catch (error) {
      console.error('Error loading invoices:', error);
      Alert.alert(t('error'), t('failed_to_load_invoices'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applyFilters = (invoicesToFilter, query, mode) => {
    let filtered = [...invoicesToFilter];
    
    // Apply search query
    if (query) {
      filtered = filtered.filter(invoice => 
        invoice.customerName.toLowerCase().includes(query.toLowerCase()) ||
        invoice.id.toLowerCase().includes(query.toLowerCase())
      );
    }
    
    // Apply filter mode
    if (mode !== 'all') {
      filtered = filtered.filter(invoice => invoice.status === mode);
    }
    
    setFilteredInvoices(filtered);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadInvoices();
  };

  const onChangeSearch = (query) => {
    setSearchQuery(query);
    applyFilters(invoices, query, filterMode);
  };

  const onFilterChange = (mode) => {
    setFilterMode(mode);
    applyFilters(invoices, searchQuery, mode);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered':
        return '#4caf50';
      case 'cancelled':
        return '#f44336';
      case 'issued':
      default:
        return '#2196F3';
    }
  };

  const getPaymentStatusColor = (paymentStatus) => {
    switch (paymentStatus) {
      case 'paid':
        return '#4caf50';
      case 'partial':
        return '#ff9800';
      case 'unpaid':
      default:
        return '#f44336';
    }
  };

  const handleViewInvoice = async (invoice) => {
    try {
      setProcessingInvoiceId(invoice.id);
      
      // Get customer and business info
      const customer = await BusinessService.getCustomerById(invoice.customerId);
      const businessInfo = await BusinessService.getBusinessInfo();
      
      if (!customer || !businessInfo) {
        Alert.alert(t('error'), t('missing_invoice_data'));
        return;
      }
      
      // Generate PDF
      const pdfUri = await generateInvoicePDF(invoice, customer, businessInfo);
      
      // Open PDF
      await Print.printAsync({
        uri: pdfUri,
        preview: true,
      });
    } catch (error) {
      console.error('Error viewing invoice:', error);
      Alert.alert(t('error'), t('error') + ': ' + error.message);
    } finally {
      setProcessingInvoiceId(null);
    }
  };

  const handleShareInvoice = async (invoice) => {
    try {
      setProcessingInvoiceId(invoice.id);
      
      // Get customer and business info
      const customer = await BusinessService.getCustomerById(invoice.customerId);
      const businessInfo = await BusinessService.getBusinessInfo();
      
      if (!customer || !businessInfo) {
        Alert.alert(t('error'), t('missing_invoice_data'));
        return;
      }
      
      // Generate and share PDF
      const pdfUri = await generateInvoicePDF(invoice, customer, businessInfo);
      await sharePDF(pdfUri, `Invoice #${invoice.id.substring(0, 8)}`);
    } catch (error) {
      console.error('Error sharing invoice:', error);
      Alert.alert(t('error'), t('error') + ': ' + error.message);
    } finally {
      setProcessingInvoiceId(null);
    }
  };

  const renderInvoiceItem = ({ item }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.headerRow}>
          <View>
            <Title>#{item.id.substring(0, 8)}</Title>
            <Paragraph>{item.customerName}</Paragraph>
          </View>
          <View style={styles.statusContainer}>
            <Chip 
              style={[styles.statusChip, { backgroundColor: getStatusColor(item.status) }]}
              textStyle={styles.statusText}
            >
              {t(item.status)}
            </Chip>
            <Chip 
              style={[styles.statusChip, { backgroundColor: getPaymentStatusColor(item.paymentStatus) }]}
              textStyle={styles.statusText}
            >
              {t(item.paymentStatus)}
            </Chip>
          </View>
        </View>
        
        <Divider style={styles.divider} />
        
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('date')}:</Text>
            <Text style={styles.detailValue}>{formatDate(item.date)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('items')}:</Text>
            <Text style={styles.detailValue}>{item.items.length}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('total_sdg')}:</Text>
            <Text style={styles.detailValue}>{formatCurrency(item.totalCurrentSdg, 'SDG')}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('total_usd')}:</Text>
            <Text style={styles.detailValue}>{formatCurrency(item.totalUsd, 'USD')}</Text>
          </View>
        </View>
      </Card.Content>
      
      <Card.Actions>
        <Button 
          icon="eye" 
          mode="outlined" 
          onPress={() => handleViewInvoice(item)}
          loading={processingInvoiceId === item.id}
          disabled={processingInvoiceId === item.id}
          style={styles.actionButton}
        >
          {t('view')}
        </Button>
        <Button 
          icon="share" 
          mode="contained" 
          onPress={() => handleShareInvoice(item)}
          loading={processingInvoiceId === item.id}
          disabled={processingInvoiceId === item.id}
          style={styles.actionButton}
        >
          {t('share')}
        </Button>
        <Button 
          icon="information" 
          mode="text" 
          onPress={() => navigateToInvoiceDetail(navigation, item.id)}
          style={styles.actionButton}
        >
          {t('details')}
        </Button>
      </Card.Actions>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder={t('search_invoices')}
        onChangeText={onChangeSearch}
        value={searchQuery}
        style={styles.searchBar}
      />
      
      <View style={styles.filtersContainer}>
        <Chip 
          selected={filterMode === 'all'} 
          onPress={() => onFilterChange('all')}
          style={styles.filterChip}
        >
          {t('all')}
        </Chip>
        <Chip 
          selected={filterMode === 'issued'} 
          onPress={() => onFilterChange('issued')}
          style={styles.filterChip}
        >
          {t('issued')}
        </Chip>
        <Chip 
          selected={filterMode === 'delivered'} 
          onPress={() => onFilterChange('delivered')}
          style={styles.filterChip}
        >
          {t('delivered')}
        </Chip>
        <Chip 
          selected={filterMode === 'cancelled'} 
          onPress={() => onFilterChange('cancelled')}
          style={styles.filterChip}
        >
          {t('cancelled')}
        </Chip>
      </View>
      
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#403D39" />
          <Text style={styles.loadingText}>{t('loading')}</Text>
        </View>
      ) : filteredInvoices.length > 0 ? (
        <FlatList
          data={filteredInvoices}
          renderItem={renderInvoiceItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('no_invoices_found')}</Text>
          <Button 
            mode="contained" 
            onPress={() => navigation.navigate('Customers')}
            style={styles.createButton}
          >
            {t('create_invoice')}
          </Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFCF2',
  },
  searchBar: {
    margin: 10,
    elevation: 2,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  filterChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  listContainer: {
    padding: 10,
  },
  card: {
    marginBottom: 15,
    elevation: 2,
    backgroundColor: '#FFFCF2',
    borderColor: '#E6E2DD',
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusChip: {
    marginBottom: 5,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
  },
  divider: {
    marginVertical: 10,
  },
  detailsContainer: {
    marginTop: 5,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    marginBottom: 20,
    color: '#666',
  },
  createButton: {
    marginTop: 10,
    backgroundColor: '#403D39',
  },
});
