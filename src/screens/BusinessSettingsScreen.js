import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import {
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  ActivityIndicator,
  Divider,
  IconButton,
} from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { BusinessService } from '../services/BusinessService';
import { useLanguage } from '../localization/LanguageContext';

export default function BusinessSettingsScreen({ navigation }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [businessInfo, setBusinessInfo] = useState(null);
  const [logo, setLogo] = useState(null);

  // Load business info
  useEffect(() => {
    loadBusinessInfo();
  }, []);

  const loadBusinessInfo = async () => {
    try {
      setLoading(true);
      const info = await BusinessService.getBusinessInfo();
      setBusinessInfo(info);
      setLogo(info.logo);
      setLoading(false);
    } catch (error) {
      console.error('Error loading business info:', error);
      Alert.alert('Error', 'Failed to load business information');
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setBusinessInfo({
      ...businessInfo,
      [field]: value,
    });
  };

  const handleAdditionalInfoChange = (field, value) => {
    setBusinessInfo({
      ...businessInfo,
      additionalInfo: {
        ...businessInfo.additionalInfo,
        [field]: value,
      },
    });
  };

  const pickImage = async () => {
    try {
      // Request permissions
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Permission to access media library is required');
          return;
        }
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        // Set the logo as base64 string
        const base64Image = `data:image/${asset.uri.split('.').pop()};base64,${asset.base64}`;
        setLogo(base64Image);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Update business info with the new logo
      const updatedInfo = {
        ...businessInfo,
        logo: logo,
      };
      
      await BusinessService.updateBusinessInfo(updatedInfo);
      
      Alert.alert('Success', 'Business information saved successfully');
      navigation.goBack();
    } catch (error) {
      console.error('Error saving business info:', error);
      Alert.alert('Error', 'Failed to save business information');
    } finally {
      setSaving(false);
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
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('business_settings')}</Title>
          <Paragraph>{t('business_settings_description')}</Paragraph>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('business_logo')}</Title>
          <View style={styles.logoContainer}>
            {logo ? (
              <Image source={{ uri: logo }} style={styles.logo} />
            ) : (
              <View style={styles.placeholderLogo}>
                <IconButton icon="image" size={40} color="#999" />
              </View>
            )}
            <Button
              mode="contained"
              onPress={pickImage}
              style={styles.logoButton}
            >
              {t('choose_logo')}
            </Button>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('business_information')}</Title>
          <TextInput
            label={t('business_name')}
            value={businessInfo.name}
            onChangeText={(text) => handleInputChange('name', text)}
            style={styles.input}
          />
          <TextInput
            label={t('business_address')}
            value={businessInfo.address}
            onChangeText={(text) => handleInputChange('address', text)}
            style={styles.input}
            multiline
          />
          <TextInput
            label={t('business_phone')}
            value={businessInfo.phone}
            onChangeText={(text) => handleInputChange('phone', text)}
            style={styles.input}
            keyboardType="phone-pad"
          />
          <TextInput
            label={t('business_email')}
            value={businessInfo.email}
            onChangeText={(text) => handleInputChange('email', text)}
            style={styles.input}
            keyboardType="email-address"
          />
          <TextInput
            label={t('business_website')}
            value={businessInfo.website}
            onChangeText={(text) => handleInputChange('website', text)}
            style={styles.input}
            keyboardType="url"
          />
          <TextInput
            label={t('tax_number')}
            value={businessInfo.taxNumber}
            onChangeText={(text) => handleInputChange('taxNumber', text)}
            style={styles.input}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('additional_information')}</Title>
          <Paragraph>{t('additional_information_description')}</Paragraph>
          
          <TextInput
            label={t('invoice_footer')}
            value={businessInfo.additionalInfo.invoiceFooter || ''}
            onChangeText={(text) => handleAdditionalInfoChange('invoiceFooter', text)}
            style={styles.input}
            multiline
          />
          
          <TextInput
            label={t('payment_instructions')}
            value={businessInfo.additionalInfo.paymentInstructions || ''}
            onChangeText={(text) => handleAdditionalInfoChange('paymentInstructions', text)}
            style={styles.input}
            multiline
          />
        </Card.Content>
      </Card>

      <View style={styles.buttonContainer}>
        <Button
          mode="outlined"
          onPress={() => navigation.goBack()}
          style={styles.button}
          disabled={saving}
        >
          {t('cancel')}
        </Button>
        <Button
          mode="contained"
          onPress={handleSave}
          style={styles.button}
          loading={saving}
          disabled={saving}
        >
          {t('save')}
        </Button>
      </View>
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
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  card: {
    marginBottom: 15,
  },
  logoContainer: {
    alignItems: 'center',
    marginVertical: 15,
  },
  logo: {
    width: 150,
    height: 150,
    borderRadius: 10,
    marginBottom: 10,
  },
  placeholderLogo: {
    width: 150,
    height: 150,
    borderRadius: 10,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  logoButton: {
    marginTop: 10,
  },
  input: {
    marginBottom: 15,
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
