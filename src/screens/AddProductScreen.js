import React, { useState, useEffect } from 'react';
import { 
  View, StyleSheet, ScrollView, Text, Alert, 
  KeyboardAvoidingView, Platform 
} from 'react-native';
import { 
  TextInput, Button, Card, Title, Paragraph, 
  IconButton, Divider, ActivityIndicator, Snackbar 
} from 'react-native-paper';
import { ExchangeRateService } from '../services/ExchangeRateService';
import { ProductService } from '../services/ProductService';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function AddProductScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [latestRate, setLatestRate] = useState(null);
  const [products, setProducts] = useState([
    { name: '', description: '', quantity: '', priceSdg: '' }
  ]);

  const loadExchangeRate = async () => {
    try {
      setLoading(true);
      const rate = await ExchangeRateService.getLatestRate();
      setLatestRate(rate);
      
      if (!rate) {
        Alert.alert(
          'No Exchange Rate',
          'Please add an exchange rate before adding products.',
          [
            { text: 'Add Rate', onPress: () => navigation.navigate('ExchangeRate') },
            { text: 'Cancel', onPress: () => navigation.goBack(), style: 'cancel' }
          ]
        );
      }
    } catch (error) {
      console.error('Error loading exchange rate:', error);
      setSnackbarMessage('Failed to load exchange rate');
      setSnackbarVisible(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExchangeRate();
  }, []);

  const handleProductChange = (index, field, value) => {
    const updatedProducts = [...products];
    updatedProducts[index][field] = value;
    setProducts(updatedProducts);
  };

  const addProductField = () => {
    setProducts([...products, { name: '', description: '', quantity: '', priceSdg: '' }]);
  };

  const removeProductField = (index) => {
    if (products.length > 1) {
      const updatedProducts = [...products];
      updatedProducts.splice(index, 1);
      setProducts(updatedProducts);
    }
  };

  const validateProducts = () => {
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      if (!product.name.trim()) {
        return { valid: false, message: `Product ${i + 1}: Name is required` };
      }
      if (!product.quantity || isNaN(product.quantity) || parseInt(product.quantity) <= 0) {
        return { valid: false, message: `Product ${i + 1}: Valid quantity is required` };
      }
      if (!product.priceSdg || isNaN(product.priceSdg) || parseFloat(product.priceSdg) <= 0) {
        return { valid: false, message: `Product ${i + 1}: Valid price is required` };
      }
    }
    return { valid: true };
  };

  const handleSubmit = async () => {
    const validation = validateProducts();
    if (!validation.valid) {
      Alert.alert('Validation Error', validation.message);
      return;
    }

    if (!latestRate) {
      Alert.alert(
        'No Exchange Rate',
        'Please add an exchange rate before adding products.',
        [
          { text: 'Add Rate', onPress: () => navigation.navigate('ExchangeRate') },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
      return;
    }

    try {
      setSubmitting(true);
      
      // Format products for the service
      const formattedProducts = products.map(product => ({
        name: product.name.trim(),
        description: product.description.trim(),
        quantity: parseInt(product.quantity),
        priceSdg: parseFloat(product.priceSdg)
      }));
      
      // Add the product batch
      await ProductService.addProductBatch(formattedProducts);
      
      setSnackbarMessage('Products added successfully');
      setSnackbarVisible(true);
      
      // Reset the form
      setProducts([{ name: '', description: '', quantity: '', priceSdg: '' }]);
      
      // Navigate back to products list after a short delay
      setTimeout(() => {
        navigation.navigate('ProductsList');
      }, 1000);
    } catch (error) {
      console.error('Error adding products:', error);
      Alert.alert('Error', 'Failed to add products: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const calculateUsdPrice = (sdgPrice) => {
    if (!latestRate || !sdgPrice || isNaN(sdgPrice)) {
      return 'N/A';
    }
    const usdPrice = latestRate.convertSdgToUsd(parseFloat(sdgPrice));
    return formatCurrency(usdPrice, 'USD');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading exchange rate...</Text>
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

        <Card style={styles.formCard}>
          <Card.Content>
            <Title>Add Products</Title>
            <Paragraph>Add one or more products to inventory</Paragraph>
            
            {products.map((product, index) => (
              <View key={index} style={styles.productContainer}>
                <View style={styles.productHeader}>
                  <Text style={styles.productTitle}>Product {index + 1}</Text>
                  {products.length > 1 && (
                    <IconButton
                      icon="delete"
                      size={20}
                      onPress={() => removeProductField(index)}
                    />
                  )}
                </View>
                
                <TextInput
                  label="Product Name *"
                  value={product.name}
                  onChangeText={(text) => handleProductChange(index, 'name', text)}
                  style={styles.input}
                />
                
                <TextInput
                  label="Description"
                  value={product.description}
                  onChangeText={(text) => handleProductChange(index, 'description', text)}
                  style={styles.input}
                  multiline
                />
                
                <TextInput
                  label="Quantity *"
                  value={product.quantity}
                  onChangeText={(text) => handleProductChange(index, 'quantity', text)}
                  keyboardType="numeric"
                  style={styles.input}
                />
                
                <TextInput
                  label="Price (SDG) *"
                  value={product.priceSdg}
                  onChangeText={(text) => handleProductChange(index, 'priceSdg', text)}
                  keyboardType="numeric"
                  style={styles.input}
                />
                
                {product.priceSdg && !isNaN(product.priceSdg) && latestRate && (
                  <View style={styles.conversionContainer}>
                    <Text style={styles.conversionLabel}>Price (USD):</Text>
                    <Text style={styles.conversionValue}>
                      {calculateUsdPrice(product.priceSdg)}
                    </Text>
                  </View>
                )}
                
                {index < products.length - 1 && <Divider style={styles.divider} />}
              </View>
            ))}
            
            <Button 
              icon="plus" 
              mode="outlined" 
              onPress={addProductField}
              style={styles.addButton}
            >
              Add Another Product
            </Button>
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
              onPress={handleSubmit}
              loading={submitting}
              disabled={submitting || !latestRate}
            >
              Save Products
            </Button>
          </Card.Actions>
        </Card>
      </ScrollView>
      
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        action={{
          label: 'Close',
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
  productContainer: {
    marginBottom: 10,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },
  productTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  input: {
    marginBottom: 10,
    backgroundColor: 'transparent',
  },
  conversionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#f0f8ff',
    borderRadius: 5,
    marginBottom: 10,
  },
  conversionLabel: {
    fontSize: 16,
  },
  conversionValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    marginVertical: 15,
  },
  addButton: {
    marginTop: 10,
  },
  actions: {
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
});
