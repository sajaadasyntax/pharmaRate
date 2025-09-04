import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { Card, Title, Paragraph, ActivityIndicator, Text, Divider, List } from 'react-native-paper';
import Logo from '../components/Logo';
import { ServiceFactory } from '../services/ServiceFactory';
import { formatNumber, formatDate } from '../utils/formatters';
import { useLanguage } from '../localization/LanguageContext';
import { MaterialIcons } from '@expo/vector-icons';

export default function HomeScreen({ navigation }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [latestRate, setLatestRate] = useState(null);
  const [productCount, setProductCount] = useState(0);
  const [latestInvoices, setLatestInvoices] = useState([]);
  const [customerMap, setCustomerMap] = useState({});

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Get services
      const ExchangeRateService = ServiceFactory.getExchangeRateService();
      const ProductService = ServiceFactory.getProductService();
      const InvoiceService = ServiceFactory.getInvoiceService();
      const CustomerService = ServiceFactory.getCustomerService();
      
      // Get latest exchange rate
      const rate = await ExchangeRateService.getLatestRate();
      setLatestRate(rate);
      
      // Get available products count
      const products = await ProductService.getAvailableProducts();
      setProductCount(products.length);
      
      // Get latest invoices
      const invoices = await InvoiceService.getAllInvoices();
      // Sort by date (newest first) and take only the latest 5
      const latest = invoices
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
      setLatestInvoices(latest);
      
      // Get customers for the invoices
      const customers = await CustomerService.getAllCustomers();
      const customerMapping = {};
      customers.forEach(customer => {
        customerMapping[customer.id] = customer;
      });
      setCustomerMap(customerMapping);
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#403D39" />
        <Text style={styles.loadingText}>{t('loading')}</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Card style={styles.logoCard}>
        <Card.Content style={styles.logoContainer}>
          <Logo width={200} />
        </Card.Content>
      </Card>
      
      <View style={styles.quickAccessGrid}>
        <Card style={styles.quickAccessCard} onPress={() => navigation.navigate('Products')}>
          <Card.Content style={styles.quickAccessContent}>
            <MaterialIcons name="inventory" size={36} color="#403D39" />
            <Title style={styles.quickAccessTitle}>{t('products')}</Title>
            <Paragraph style={styles.quickAccessValue}>{productCount}</Paragraph>
          </Card.Content>
        </Card>
        
        <Card style={styles.quickAccessCard} onPress={() => navigation.navigate('Customers')}>
          <Card.Content style={styles.quickAccessContent}>
            <MaterialIcons name="people" size={36} color="#403D39" />
            <Title style={styles.quickAccessTitle}>{t('customers')}</Title>
          </Card.Content>
        </Card>
        
        <Card style={styles.quickAccessCard} onPress={() => navigation.navigate('Invoices')}>
          <Card.Content style={styles.quickAccessContent}>
            <MaterialIcons name="receipt" size={36} color="#403D39" />
            <Title style={styles.quickAccessTitle}>{t('invoices')}</Title>
          </Card.Content>
        </Card>
        
        <Card style={styles.quickAccessCard} onPress={() => navigation.navigate('ExchangeRate')}>
          <Card.Content style={styles.quickAccessContent}>
            <MaterialIcons name="attach-money" size={36} color="#403D39" />
            <Title style={styles.quickAccessTitle}>{t('exchange')}</Title>
            {latestRate && (
              <Paragraph style={styles.quickAccessValue}>
                {formatNumber(latestRate.rate)}
              </Paragraph>
            )}
          </Card.Content>
        </Card>
      </View>
      
      <Card style={styles.invoicesCard}>
        <Card.Content>
          <View style={styles.sectionHeader}>
            <Title>{t('latest_invoices')}</Title>
            <TouchableOpacity onPress={() => navigation.navigate('Invoices')}>
              <Text style={styles.viewAllLink}>{t('view_all')}</Text>
            </TouchableOpacity>
          </View>
          
          {latestInvoices.length === 0 ? (
            <Text style={styles.emptyText}>{t('no_invoices_found')}</Text>
          ) : (
            latestInvoices.map((invoice, index) => {
              const customer = customerMap[invoice.customerId] || { name: t('unknown_customer') };
              const isLastItem = index === latestInvoices.length - 1;
              
              return (
                <React.Fragment key={invoice.id}>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Invoices', {
                      screen: 'InvoiceDetail',
                      params: { invoiceId: invoice.id }
                    })}
                  >
                    <List.Item
                      title={customer.name}
                      description={`${formatDate(invoice.date)} · ${t(invoice.paymentStatus)}`}
                      left={props => <List.Icon {...props} icon="receipt" />}
                      right={props => (
                        <View {...props} style={styles.invoiceStatusContainer}>
                          <Text style={[
                            styles.invoiceStatus,
                            invoice.paymentStatus === 'paid' && styles.paidStatus,
                            invoice.paymentStatus === 'partial' && styles.partialStatus,
                            invoice.paymentStatus === 'unpaid' && styles.unpaidStatus,
                          ]}>
                            {t(invoice.paymentStatus)}
                          </Text>
                        </View>
                      )}
                    />
                  </TouchableOpacity>
                  {!isLastItem && <Divider />}
                </React.Fragment>
              );
            })
          )}
        </Card.Content>
      </Card>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFCF2',
    padding: 10,
  },
  logoCard: {
    marginBottom: 15,
    elevation: 2,
    backgroundColor: '#FFFCF2',
    borderColor: '#E6E2DD',
    borderWidth: 1,
  },
  logoContainer: {
    alignItems: 'center',
    paddingVertical: 20,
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
  quickAccessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  quickAccessCard: {
    width: '48%',
    marginBottom: 10,
    elevation: 2,
    backgroundColor: '#FFFCF2',
    borderColor: '#E6E2DD',
    borderWidth: 1,
  },
  quickAccessContent: {
    alignItems: 'center',
    padding: 15,
  },
  quickAccessTitle: {
    fontSize: 16,
    marginTop: 5,
    textAlign: 'center',
  },
  quickAccessValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 5,
  },
  invoicesCard: {
    marginBottom: 15,
    elevation: 2,
    backgroundColor: '#FFFCF2',
    borderColor: '#E6E2DD',
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  viewAllLink: {
    color: '#EB5E28',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginVertical: 20,
    color: '#8A817C',
  },
  invoiceStatusContainer: {
    justifyContent: 'center',
  },
  invoiceStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 'bold',
  },
  paidStatus: {
    backgroundColor: '#e6f4ea',
    color: '#34a853',
  },
  partialStatus: {
    backgroundColor: '#fff8e1',
    color: '#ffa000',
  },
  unpaidStatus: {
    backgroundColor: '#fce8e6',
    color: '#ea4335',
  },
});