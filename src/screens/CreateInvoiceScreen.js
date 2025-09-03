import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  TextInput,
  Button,
  List,
  Divider,
  ActivityIndicator,
  Snackbar,
  Checkbox,
  Text,
} from 'react-native-paper';
import { BusinessService } from '../services/BusinessService';
import { ProductService } from '../services/ProductService';
import { ExchangeRateService } from '../services/ExchangeRateService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useLanguage } from '../localization/LanguageContext';
import { navigateToInvoiceDetail } from '../utils/NavigationHelper';

export default function CreateInvoiceScreen({ route, navigation }) {
  const { customerId } = route.params;
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  const [customer, setCustomer] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState({});
  const [quantities, setQuantities] = useState({});
  const [notes, setNotes] = useState('');
  const [latestRate, setLatestRate] = useState(null);

  useEffect(() => {
    loadData();
  }, [customerId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load customer
      const customerData = await BusinessService.getCustomerById(customerId);
      if (!customerData) {
        Alert.alert(t('error'), t('customer_not_found'));
        navigation.goBack();
        return;
      }
      setCustomer(customerData);
      
      // Load available products
      const availableProducts = await ProductService.getAvailableProducts();
      setProducts(availableProducts);
      
      // Initialize quantities
      const initialQuantities = {};
      availableProducts.forEach(product => {
        initialQuantities[product.id] = '1';
      });
      setQuantities(initialQuantities);
      
      // Load latest exchange rate
      const rate = await ExchangeRateService.getLatestRate();
      setLatestRate(rate);
      
      if (!rate) {
        Alert.alert(
          t('no_exchange_rate_title'),
          t('no_exchange_rate_message'),
          [
            { text: t('add_rate'), onPress: () => navigation.navigate('ExchangeRate') },
            { text: t('cancel'), onPress: () => navigation.goBack(), style: 'cancel' }
          ]
        );
      }
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert(t('error'), t('failed_to_load_data'));
    } finally {
      setLoading(false);
    }
  };

  const toggleProductSelection = (productId) => {
    setSelectedProducts({
      ...selectedProducts,
      [productId]: !selectedProducts[productId]
    });
  };

  const handleQuantityChange = (productId, value) => {
    // Only allow positive integers
    if (/^\d*$/.test(value)) {
      setQuantities({
        ...quantities,
        [productId]: value
      });
    }
  };

  const createInvoice = async () => {
    try {
      // Check if any products are selected
      const selectedProductIds = Object.keys(selectedProducts).filter(id => selectedProducts[id]);
      if (selectedProductIds.length === 0) {
        Alert.alert(t('error'), t('no_products_selected'));
        return;
      }
      
      // Validate quantities
      for (const productId of selectedProductIds) {
        const quantity = parseInt(quantities[productId]);
        const product = products.find(p => p.id === productId);
        
        if (!quantity || quantity <= 0) {
          Alert.alert(t('error'), t('enter_valid_quantity_for_product', { name: product.name }));
          return;
        }
        
        if (quantity > product.remaining) {
          Alert.alert(
            t('error'),
            t('cannot_withdraw_more_than_available', { 
              quantity, 
              remaining: product.remaining,
              name: product.name 
            })
          );
          return;
        }
      }
      
      setSubmitting(true);
      
      // Create invoice items
      const invoiceItems = [];
      for (const productId of selectedProductIds) {
        const product = products.find(p => p.id === productId);
        const quantity = parseInt(quantities[productId]);
        
        // Withdraw product
        await ProductService.withdrawProduct(productId, quantity);
        
        // Add to invoice items
        invoiceItems.push({
          productId: product.id,
          name: product.name,
          quantity: quantity,
          priceUsd: product.priceUsd,
          priceSdg: product.priceSdg,
          originalPriceSdg: product.priceSdg,
          currentPriceSdg: product.priceUsd * latestRate.rate
        });
      }
      
      // Create invoice
      const invoice = await BusinessService.createInvoice(
        customerId,
        invoiceItems,
        notes
      );
      
      setSnackbarMessage(t('invoice_created_successfully'));
      setSnackbarVisible(true);
      
      // Navigate to invoice detail screen
      setTimeout(() => {
        navigateToInvoiceDetail(navigation, invoice.id);
      }, 1000);
    } catch (error) {
      console.error('Error creating invoice:', error);
      Alert.alert(t('error'), t('failed_to_create_invoice'));
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Paragraph style={styles.loadingText}>{t('loading')}</Paragraph>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView style={styles.scrollContainer}>
        <Card style={styles.card}>
          <Card.Content>
            <Title>{t('create_invoice')}</Title>
            <Paragraph>{t('create_invoice_for', { name: customer.name })}</Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>{t('customer_details')}</Title>
            <List.Item
              title={customer.name}
              description={customer.phone}
              left={props => <List.Icon {...props} icon="account" />}
            />
            {customer.email ? (
              <List.Item
                title={customer.email}
                left={props => <List.Icon {...props} icon="email" />}
              />
            ) : null}
            {customer.address ? (
              <List.Item
                title={customer.address}
                left={props => <List.Icon {...props} icon="map-marker" />}
              />
            ) : null}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>{t('select_products')}</Title>
            <Paragraph>{t('select_products_description')}</Paragraph>
            <Divider style={styles.divider} />
            
            {products.length > 0 ? (
              products.map(product => (
                <View key={product.id} style={styles.productItem}>
                  <View style={styles.productHeader}>
                    <Checkbox
                      status={selectedProducts[product.id] ? 'checked' : 'unchecked'}
                      onPress={() => toggleProductSelection(product.id)}
                    />
                    <View style={styles.productInfo}>
                      <Text style={styles.productName}>{product.name}</Text>
                      <Text style={styles.productDetails}>
                        {t('available')}: {product.remaining} • 
                        {formatCurrency(product.priceSdg, 'SDG')} • 
                        {formatDate(product.purchaseDate)}
                      </Text>
                    </View>
                  </View>
                  
                  {selectedProducts[product.id] && (
                    <View style={styles.quantityContainer}>
                      <Text style={styles.quantityLabel}>{t('quantity')}:</Text>
                      <TextInput
                        value={quantities[product.id]}
                        onChangeText={(text) => handleQuantityChange(product.id, text)}
                        keyboardType="numeric"
                        style={styles.quantityInput}
                        disabled={!selectedProducts[product.id]}
                      />
                      <Text style={styles.maxQuantity}>
                        {t('max')}: {product.remaining}
                      </Text>
                    </View>
                  )}
                  <Divider style={styles.itemDivider} />
                </View>
              ))
            ) : (
              <Paragraph style={styles.noProductsText}>
                {t('no_products_available')}
              </Paragraph>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>{t('invoice_notes')}</Title>
            <TextInput
              placeholder={t('enter_notes')}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              style={styles.notesInput}
            />
          </Card.Content>
        </Card>

        <View style={styles.buttonContainer}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.button}
            disabled={submitting}
          >
            {t('cancel')}
          </Button>
          <Button
            mode="contained"
            onPress={createInvoice}
            style={styles.button}
            loading={submitting}
            disabled={submitting || !latestRate || products.length === 0}
          >
            {t('create_invoice')}
          </Button>
        </View>
      </ScrollView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        action={{
          label: t('close'),
          onPress: () => setSnackbarVisible(false),
        }}
      >
        {snackbarMessage}
      </Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flex: 1,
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
  card: {
    marginBottom: 15,
  },
  divider: {
    marginVertical: 15,
  },
  productItem: {
    marginBottom: 10,
  },
  productHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productInfo: {
    flex: 1,
    marginLeft: 10,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  productDetails: {
    fontSize: 14,
    color: '#666',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginLeft: 40,
  },
  quantityLabel: {
    fontSize: 14,
    marginRight: 10,
  },
  quantityInput: {
    width: 80,
    height: 40,
    marginRight: 10,
  },
  maxQuantity: {
    fontSize: 12,
    color: '#666',
  },
  itemDivider: {
    marginVertical: 10,
  },
  noProductsText: {
    textAlign: 'center',
    fontStyle: 'italic',
    color: '#666',
  },
  notesInput: {
    backgroundColor: 'transparent',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  button: {
    flex: 1,
    marginHorizontal: 5,
  },
});
