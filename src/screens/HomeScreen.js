import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Card, Title, Paragraph, Button, ActivityIndicator, Text, IconButton } from 'react-native-paper';
import Logo from '../components/Logo';
import { ProductService } from '../services/ProductService';
import { ExchangeRateService } from '../services/ExchangeRateService';
import { formatCurrency, formatNumber } from '../utils/formatters';
import { useLanguage } from '../localization/LanguageContext';
import { MaterialIcons } from '@expo/vector-icons';

export default function HomeScreen({ navigation }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [inventoryValue, setInventoryValue] = useState({
    totalUsd: 0,
    totalCurrentSdg: 0,
  });
  const [latestRate, setLatestRate] = useState(null);
  const [productCount, setProductCount] = useState(0);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Get inventory value
      const value = await ProductService.getInventoryValue();
      setInventoryValue(value);
      
      // Get latest exchange rate
      const rate = await ExchangeRateService.getLatestRate();
      setLatestRate(rate);
      
      // Get available products count
      const products = await ProductService.getAvailableProducts();
      setProductCount(products.length);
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

      <Card style={styles.summaryCard}>
        <Card.Content>
          <Title>{t('inventory_summary')}</Title>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{t('value_usd')}</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(inventoryValue.totalUsd, 'USD')}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{t('current_value_sdg')}</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(inventoryValue.totalCurrentSdg, 'SDG')}
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.actionsCard}>
        <Card.Content>
          <Title>{t('quick_actions')}</Title>
        </Card.Content>
        <Card.Actions style={styles.actionButtons}>
          <Button 
            mode="contained" 
            icon="plus"
            onPress={() => navigation.navigate('Products', { screen: 'AddProduct' })}
            style={styles.actionButton}
          >
            {t('add_products')}
          </Button>
          <Button 
            mode="outlined" 
            icon="minus"
            onPress={() => navigation.navigate('Products', { screen: 'WithdrawProduct' })}
            style={styles.actionButton}
          >
            {t('withdraw_products')}
          </Button>
        </Card.Actions>
        <Card.Actions style={styles.actionButtons}>
          <Button 
            mode="contained" 
            icon="receipt"
            onPress={() => navigation.navigate('Customers', { screen: 'CustomersList' })}
            style={styles.actionButton}
          >
            {t('create_invoice')}
          </Button>
          <Button 
            mode="outlined" 
            icon="cog"
            onPress={() => navigation.navigate('Settings')}
            style={styles.actionButton}
          >
            {t('settings')}
          </Button>
        </Card.Actions>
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
  summaryCard: {
    marginBottom: 15,
    elevation: 2,
    backgroundColor: '#FFFCF2',
    borderColor: '#E6E2DD',
    borderWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  summaryItem: {
    alignItems: 'center',
    padding: 10,
    flex: 1,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  actionsCard: {
    marginBottom: 15,
    elevation: 2,
    backgroundColor: '#FFFCF2',
    borderColor: '#E6E2DD',
    borderWidth: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  actionButton: {
    flex: 1,
    margin: 5,
  },
});