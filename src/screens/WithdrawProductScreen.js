import React, { useState, useEffect } from 'react';
import { 
  View, StyleSheet, ScrollView, Text, Alert, 
  KeyboardAvoidingView, Platform 
} from 'react-native';
import { 
  TextInput, Button, Card, Title, Paragraph, 
  ActivityIndicator, Snackbar, Divider,
  RadioButton, List, Dialog, Portal
} from 'react-native-paper';
import { ProductService } from '../services/ProductService';
import { ExchangeRateService } from '../services/ExchangeRateService';
import { BusinessService } from '../services/BusinessService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useLanguage } from '../localization/LanguageContext';
import { navigateToInvoiceDetail } from '../utils/NavigationHelper';

export default function WithdrawProductScreen({ route, navigation }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [withdrawQuantity, setWithdrawQuantity] = useState('');
  const [latestRate, setLatestRate] = useState(null);
  const [withdrawalInfo, setWithdrawalInfo] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [customerDialogVisible, setCustomerDialogVisible] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });

  // If a productId is passed via route params, pre-select that product
  const initialProductId = route.params?.productId;

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load available products
      const availableProducts = await ProductService.getAvailableProducts();
      setProducts(availableProducts);
      
      // Load latest exchange rate
      const rate = await ExchangeRateService.getLatestRate();
      setLatestRate(rate);
      
      // Load customers
      const allCustomers = await BusinessService.getAllCustomers();
      setCustomers(allCustomers);
      
      // If a product ID was passed, pre-select it
      if (initialProductId) {
        const product = availableProducts.find(p => p.id === initialProductId);
        if (product) {
          setSelectedProduct(product);
        }
      }
      
      if (availableProducts.length === 0) {
        Alert.alert(
          t('no_products_title'),
          t('no_products_available'),
          [{ text: t('ok'), onPress: () => navigation.goBack() }]
        );
      }
      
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
      setSnackbarMessage(t('failed_to_load_data'));
      setSnackbarVisible(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleQuantityChange = (text) => {
    // Only allow positive integers
    if (/^\d*$/.test(text)) {
      setWithdrawQuantity(text);
    }
  };

  const calculateWithdrawal = () => {
    if (!selectedProduct || !withdrawQuantity || !latestRate) {
      return;
    }
    
    const quantity = parseInt(withdrawQuantity);
    if (isNaN(quantity) || quantity <= 0 || quantity > selectedProduct.remaining) {
      return;
    }
    
    // Calculate withdrawal values
    const originalPriceSdg = selectedProduct.priceSdg * quantity;
    const currentPriceSdg = selectedProduct.priceUsd * latestRate.rate * quantity;
    const priceDifference = currentPriceSdg - originalPriceSdg;
    
    setWithdrawalInfo({
      product: selectedProduct,
      quantity,
      originalPriceSdg,
      currentPriceSdg,
      priceDifference,
      exchangeRateAtPurchase: selectedProduct.exchangeRate,
      currentExchangeRate: latestRate.rate
    });
    
    setShowPreview(true);
  };

  const handleInputChange = (field, value) => {
    setNewCustomer({
      ...newCustomer,
      [field]: value,
    });
  };

  const resetNewCustomer = () => {
    setNewCustomer({
      name: '',
      phone: '',
      email: '',
      address: '',
      notes: '',
    });
  };

  const handleAddCustomer = async () => {
    try {
      if (!newCustomer.name || !newCustomer.phone) {
        Alert.alert(t('error'), t('name_phone_required'));
        return;
      }

      const customer = await BusinessService.addCustomer(newCustomer);
      setCustomers([...customers, customer]);
      setSelectedCustomer(customer);
      setCustomerDialogVisible(false);
      resetNewCustomer();
    } catch (error) {
      console.error('Error adding customer:', error);
      Alert.alert(t('error'), t('failed_to_add_customer'));
    }
  };

  const handleWithdraw = async () => {
    if (!selectedProduct || !withdrawQuantity || !latestRate) {
      Alert.alert(t('error'), t('select_product_and_quantity'));
      return;
    }
    
    if (!selectedCustomer) {
      Alert.alert(t('error'), t('select_customer'));
      return;
    }
    
    const quantity = parseInt(withdrawQuantity);
    if (isNaN(quantity) || quantity <= 0) {
      Alert.alert(t('error'), t('enter_valid_quantity'));
      return;
    }
    
    if (quantity > selectedProduct.remaining) {
      Alert.alert(t('error'), t('cannot_withdraw_more_than_available', { quantity, remaining: selectedProduct.remaining }));
      return;
    }
    
    try {
      setSubmitting(true);
      
      // Perform the withdrawal
      const result = await ProductService.withdrawProduct(selectedProduct.id, quantity);
      
      // Create invoice item
      const invoiceItem = {
        productId: selectedProduct.id,
        name: selectedProduct.name,
        quantity: quantity,
        priceUsd: selectedProduct.priceUsd,
        priceSdg: selectedProduct.priceSdg,
        originalPriceSdg: selectedProduct.priceSdg,
        currentPriceSdg: selectedProduct.priceUsd * latestRate.rate
      };
      
      // Create invoice
      const invoice = await BusinessService.createInvoice(
        selectedCustomer.id,
        [invoiceItem],
        t('withdrawal_invoice_note', { date: new Date().toLocaleDateString() })
      );
      
      setSnackbarMessage(t('product_withdrawn_successfully'));
      setSnackbarVisible(true);
      
      // Navigate to invoice detail screen after a short delay to allow state updates
      setTimeout(() => {
        navigateToInvoiceDetail(navigation, invoice.id);
      }, 500);
    } catch (error) {
      console.error('Error withdrawing product:', error);
      Alert.alert(t('error'), t('failed_to_withdraw') + ': ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading products...</Text>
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
        {latestRate && (
          <Card style={styles.rateCard}>
            <Card.Content>
              <Title>Current Exchange Rate</Title>
              <Paragraph style={styles.rateText}>
                1 USD = {latestRate.rate} SDG
              </Paragraph>
              <Paragraph style={styles.dateText}>
                Date: {formatDate(latestRate.date)}
              </Paragraph>
            </Card.Content>
          </Card>
        )}

        {!showPreview ? (
          <Card style={styles.formCard}>
            <Card.Content>
              <Title>{t('withdraw_products_title')}</Title>
              <Paragraph>{t('withdraw_description')}</Paragraph>
              
              <Text style={styles.sectionTitle}>{t('select_product')}</Text>
              <RadioButton.Group
                onValueChange={(value) => {
                  const product = products.find(p => p.id === value);
                  setSelectedProduct(product);
                }}
                value={selectedProduct?.id || ''}
              >
                <ScrollView style={styles.productList}>
                  {products.map((product) => (
                    <List.Item
                      key={product.id}
                      title={product.name}
                      description={`${product.remaining} ${t('remaining')} • ${formatCurrency(product.priceSdg, 'SDG')} • ${formatDate(product.purchaseDate)}`}
                      left={() => <RadioButton value={product.id} />}
                      onPress={() => setSelectedProduct(product)}
                      style={[
                        styles.productItem,
                        selectedProduct?.id === product.id && styles.selectedProductItem
                      ]}
                    />
                  ))}
                </ScrollView>
              </RadioButton.Group>
              
              <Divider style={styles.divider} />
              
              <Text style={styles.sectionTitle}>{t('select_customer')}</Text>
              {customers.length > 0 ? (
                <RadioButton.Group
                  onValueChange={(value) => {
                    const customer = customers.find(c => c.id === value);
                    setSelectedCustomer(customer);
                  }}
                  value={selectedCustomer?.id || ''}
                >
                  <ScrollView style={styles.customerList}>
                    {customers.map((customer) => (
                      <List.Item
                        key={customer.id}
                        title={customer.name}
                        description={customer.phone}
                        left={() => <RadioButton value={customer.id} />}
                        onPress={() => setSelectedCustomer(customer)}
                        style={[
                          styles.customerItem,
                          selectedCustomer?.id === customer.id && styles.selectedCustomerItem
                        ]}
                      />
                    ))}
                  </ScrollView>
                </RadioButton.Group>
              ) : (
                <View style={styles.noCustomersContainer}>
                  <Text style={styles.noCustomersText}>{t('no_customers')}</Text>
                </View>
              )}
              
              <Button
                mode="outlined"
                icon="plus"
                onPress={() => setCustomerDialogVisible(true)}
                style={styles.addCustomerButton}
              >
                {t('add_new_customer')}
              </Button>
              
              {selectedProduct && (
                <>
                  <Divider style={styles.divider} />
                  
                  <Text style={styles.sectionTitle}>Product Details</Text>
                  <View style={styles.detailsContainer}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Name:</Text>
                      <Text style={styles.detailValue}>{selectedProduct.name}</Text>
                    </View>
                    {selectedProduct.description ? (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Description:</Text>
                        <Text style={styles.detailValue}>{selectedProduct.description}</Text>
                      </View>
                    ) : null}
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Available:</Text>
                      <Text style={styles.detailValue}>
                        {selectedProduct.remaining} / {selectedProduct.quantity}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Original Price:</Text>
                      <Text style={styles.detailValue}>
                        {formatCurrency(selectedProduct.priceSdg, 'SDG')}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>USD Price:</Text>
                      <Text style={styles.detailValue}>
                        {formatCurrency(selectedProduct.priceUsd, 'USD')}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Purchase Date:</Text>
                      <Text style={styles.detailValue}>
                        {formatDate(selectedProduct.purchaseDate)}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Original Rate:</Text>
                      <Text style={styles.detailValue}>
                        1 USD = {selectedProduct.exchangeRate} SDG
                      </Text>
                    </View>
                  </View>
                  
                  <Divider style={styles.divider} />
                  
                  <Text style={styles.sectionTitle}>Withdrawal Quantity</Text>
                  <TextInput
                    label={`Quantity (max: ${selectedProduct.remaining})`}
                    value={withdrawQuantity}
                    onChangeText={handleQuantityChange}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </>
              )}
            </Card.Content>
            
            <Card.Actions style={styles.actions}>
              <Button 
                mode="outlined" 
                onPress={() => navigation.goBack()}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button 
                mode="contained" 
                onPress={calculateWithdrawal}
                disabled={
                  !selectedProduct || 
                  !withdrawQuantity || 
                  parseInt(withdrawQuantity) <= 0 ||
                  parseInt(withdrawQuantity) > selectedProduct?.remaining ||
                  !latestRate
                }
              >
                Preview Withdrawal
              </Button>
            </Card.Actions>
          </Card>
        ) : (
          <Card style={styles.formCard}>
            <Card.Content>
              <Title>Withdrawal Preview</Title>
              <Paragraph>Review the withdrawal details</Paragraph>
              
              <View style={styles.previewContainer}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Product:</Text>
                  <Text style={styles.detailValue}>{withdrawalInfo.product.name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Quantity:</Text>
                  <Text style={styles.detailValue}>{withdrawalInfo.quantity}</Text>
                </View>
                <Divider style={styles.divider} />
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Original Rate:</Text>
                  <Text style={styles.detailValue}>
                    1 USD = {withdrawalInfo.exchangeRateAtPurchase} SDG
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Current Rate:</Text>
                  <Text style={styles.detailValue}>
                    1 USD = {withdrawalInfo.currentExchangeRate} SDG
                  </Text>
                </View>
                <Divider style={styles.divider} />
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Original Value:</Text>
                  <Text style={styles.detailValue}>
                    {formatCurrency(withdrawalInfo.originalPriceSdg, 'SDG')}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Current Value:</Text>
                  <Text style={styles.detailValue}>
                    {formatCurrency(withdrawalInfo.currentPriceSdg, 'SDG')}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Difference:</Text>
                  <Text style={[
                    styles.detailValue,
                    withdrawalInfo.priceDifference > 0 ? styles.profit : styles.loss
                  ]}>
                    {formatCurrency(withdrawalInfo.priceDifference, 'SDG')}
                  </Text>
                </View>
              </View>
            </Card.Content>
            
            <Card.Actions style={styles.actions}>
              <Button 
                mode="outlined" 
                onPress={() => setShowPreview(false)}
                disabled={submitting}
              >
                Back
              </Button>
              <Button 
                mode="contained" 
                onPress={handleWithdraw}
                loading={submitting}
                disabled={submitting}
              >
                Confirm Withdrawal
              </Button>
            </Card.Actions>
          </Card>
        )}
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
      
      <Portal>
        <Dialog
          visible={customerDialogVisible}
          onDismiss={() => setCustomerDialogVisible(false)}
        >
          <Dialog.Title>{t('add_customer')}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label={t('name') + ' *'}
              value={newCustomer.name}
              onChangeText={(text) => handleInputChange('name', text)}
              style={styles.dialogInput}
            />
            <TextInput
              label={t('phone') + ' *'}
              value={newCustomer.phone}
              onChangeText={(text) => handleInputChange('phone', text)}
              keyboardType="phone-pad"
              style={styles.dialogInput}
            />
            <TextInput
              label={t('email')}
              value={newCustomer.email}
              onChangeText={(text) => handleInputChange('email', text)}
              keyboardType="email-address"
              style={styles.dialogInput}
            />
            <TextInput
              label={t('address')}
              value={newCustomer.address}
              onChangeText={(text) => handleInputChange('address', text)}
              style={styles.dialogInput}
              multiline
            />
            <TextInput
              label={t('notes')}
              value={newCustomer.notes}
              onChangeText={(text) => handleInputChange('notes', text)}
              style={styles.dialogInput}
              multiline
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setCustomerDialogVisible(false)}>
              {t('cancel')}
            </Button>
            <Button onPress={handleAddCustomer}>{t('add')}</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
  rateCard: {
    marginBottom: 15,
  },
  rateText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 5,
  },
  dateText: {
    color: '#666',
  },
  formCard: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  productList: {
    maxHeight: 200,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    marginBottom: 15,
  },
  productItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  selectedProductItem: {
    backgroundColor: '#e3f2fd',
  },
  customerList: {
    maxHeight: 200,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    marginBottom: 15,
  },
  customerItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  selectedCustomerItem: {
    backgroundColor: '#e3f2fd',
  },
  noCustomersContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noCustomersText: {
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
  addCustomerButton: {
    marginBottom: 15,
  },
  dialogInput: {
    marginBottom: 10,
    backgroundColor: 'transparent',
  },
  detailsContainer: {
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 'bold',
    maxWidth: '60%',
    textAlign: 'right',
  },
  divider: {
    marginVertical: 15,
  },
  input: {
    marginBottom: 10,
    backgroundColor: 'transparent',
  },
  actions: {
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  previewContainer: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 5,
    marginVertical: 15,
  },
  profit: {
    color: '#4caf50',
  },
  loss: {
    color: '#f44336',
  },
});
