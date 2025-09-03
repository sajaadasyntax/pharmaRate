import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Text, Alert } from 'react-native';
import { Card, Title, Paragraph, Button, ActivityIndicator, Divider } from 'react-native-paper';
import { ProductService } from '../services/ProductService';
import { ExchangeRateService } from '../services/ExchangeRateService';
import { formatCurrency, formatDate, formatPercentage } from '../utils/formatters';
import { useLanguage } from '../localization/LanguageContext';

export default function ProductDetailScreen({ route, navigation }) {
  const { t } = useLanguage();
  const { productId } = route.params;
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [latestRate, setLatestRate] = useState(null);
  const [profitLoss, setProfitLoss] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Get all products
      const products = await ProductService.getAllProducts();
      const foundProduct = products.find(p => p.id === productId);
      
      if (!foundProduct) {
        Alert.alert(t('error'), t('product_not_found'), [
          { text: t('ok'), onPress: () => navigation.goBack() }
        ]);
        return;
      }
      
      setProduct(foundProduct);
      
      // Get latest exchange rate
      const rate = await ExchangeRateService.getLatestRate();
      setLatestRate(rate);
      
      // Calculate profit/loss
      if (rate) {
        const profitLossInfo = ExchangeRateService.calculateProfitLoss(
          foundProduct.priceUsd * foundProduct.remaining,
          foundProduct.exchangeRate,
          rate.rate
        );
        setProfitLoss(profitLossInfo);
      }
    } catch (error) {
      console.error('Error loading product details:', error);
      Alert.alert(t('error'), t('error') + ': ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [productId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>{t('loading_product')}</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{t('product_not_found')}</Text>
        <Button mode="contained" onPress={() => navigation.goBack()}>
          {t('go_back')}
        </Button>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.productTitle}>{product.name}</Title>
          {product.description ? (
            <Paragraph style={styles.description}>{product.description}</Paragraph>
          ) : null}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('inventory_status')}</Title>
          <View style={styles.statusContainer}>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>{t('remaining')}:</Text>
              <Text style={styles.statusValue}>{product.remaining}</Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>{t('total')}:</Text>
              <Text style={styles.statusValue}>{product.quantity}</Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>{t('used')}:</Text>
              <Text style={styles.statusValue}>{product.quantity - product.remaining}</Text>
            </View>
          </View>
        </Card.Content>
        {product.remaining > 0 && (
          <Card.Actions>
            <Button 
              mode="contained" 
              onPress={() => navigation.navigate('WithdrawProduct', { productId: product.id })}
            >
              {t('withdraw')}
            </Button>
          </Card.Actions>
        )}
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('price_information')}</Title>
          <Divider style={styles.divider} />
          
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>{t('purchase_price_sdg')}:</Text>
            <Text style={styles.priceValue}>
              {formatCurrency(product.priceSdg, 'SDG')}
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>{t('purchase_price_usd')}:</Text>
            <Text style={styles.priceValue}>
              {formatCurrency(product.priceUsd, 'USD')}
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>{t('purchase_date')}:</Text>
            <Text style={styles.priceValue}>
              {formatDate(product.purchaseDate)}
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>{t('exchange_rate_at_purchase')}:</Text>
            <Text style={styles.priceValue}>
              1 USD = {product.exchangeRate} SDG
            </Text>
          </View>
          
          {latestRate && (
            <>
              <Divider style={styles.divider} />
              <Text style={styles.sectionTitle}>{t('current_valuation')}</Text>
              
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>{t('current_exchange_rate')}:</Text>
                <Text style={styles.priceValue}>
                  1 USD = {latestRate.rate} SDG
                </Text>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>{t('current_value_sdg')}:</Text>
                <Text style={styles.priceValue}>
                  {formatCurrency(product.priceUsd * latestRate.rate * product.remaining, 'SDG')}
                </Text>
              </View>
              
              {profitLoss && (
                <>
                  <Divider style={styles.divider} />
                  <Text style={styles.sectionTitle}>{t('profit_loss_analysis')}</Text>
                  
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>{t('original_value_sdg')}:</Text>
                    <Text style={styles.priceValue}>
                      {formatCurrency(profitLoss.originalValueSdg, 'SDG')}
                    </Text>
                  </View>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>{t('current_value_sdg')}:</Text>
                    <Text style={styles.priceValue}>
                      {formatCurrency(profitLoss.currentValueSdg, 'SDG')}
                    </Text>
                  </View>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>{t('difference')}:</Text>
                    <Text style={[
                      styles.priceValue,
                      profitLoss.isProfit ? styles.profit : styles.loss
                    ]}>
                      {formatCurrency(profitLoss.difference, 'SDG')}
                      {` (${formatPercentage(profitLoss.percentageChange)})`}
                    </Text>
                  </View>
                </>
              )}
            </>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 10,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#f44336',
    marginBottom: 20,
  },
  card: {
    marginBottom: 15,
  },
  productTitle: {
    fontSize: 24,
    marginBottom: 5,
  },
  description: {
    fontSize: 16,
    color: '#666',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 15,
  },
  statusItem: {
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  statusValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  divider: {
    marginVertical: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  profit: {
    color: '#4caf50',
  },
  loss: {
    color: '#f44336',
  },
});
