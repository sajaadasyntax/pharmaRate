import React, { useState, useRef } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Keyboard } from 'react-native';
import { Button, Text, HelperText, TextInput, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../../components/Logo';
import FormField from '../../components/FormField';
import { useLanguage } from '../../localization/LanguageContext';

const SignupScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const { register, loading } = useAuth();
  const scrollViewRef = useRef(null);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });
  
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // References for each input field to enable auto-focus
  const lastNameRef = useRef(null);
  const phoneNumberRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  
  // Function to scroll to a specific input
  const scrollToInput = (fieldIndex) => {
    if (scrollViewRef.current) {
      // Use fixed positions based on field index
      setTimeout(() => {
        const scrollPositions = [0, 100, 200, 300, 400]; // Approximate positions for each field
        scrollViewRef.current.scrollTo({
          y: scrollPositions[fieldIndex] || 0,
          animated: true,
        });
      }, 100);
    }
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {};

    // Validate first name
    if (!formData.firstName.trim()) {
      newErrors.firstName = t('first_name_required');
      isValid = false;
    }

    // Validate last name
    if (!formData.lastName.trim()) {
      newErrors.lastName = t('last_name_required');
      isValid = false;
    }

    // Validate phone number
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = t('phone_required');
      isValid = false;
    } else if (!/^[0-9]{10,15}$/.test(formData.phoneNumber.trim())) {
      newErrors.phoneNumber = t('phone_invalid');
      isValid = false;
    }

    // Validate password
    if (!formData.password) {
      newErrors.password = t('password_required');
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = t('password_too_short');
      isValid = false;
    }

    // Validate confirm password
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('passwords_not_match');
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    // Prevent multiple submissions
    if (loading) return;
    
    if (validateForm()) {
      const { confirmPassword, ...userData } = formData;
      
      const result = await register(userData);
      
      if (result.success) {
        navigation.navigate('VerifyPhone', {
          phoneNumber: formData.phoneNumber,
          verificationCode: result.verificationCode
        });
      }
    }
  };

    return (
    <SafeAreaView style={styles.container}>
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#403D39" />
          <Text style={styles.loadingText}>{t('creating_account')}</Text>
        </View>
      )}
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Logo width={180} />
        </View>
        
        <Text style={styles.title}>{t('create_account')}</Text>
        
        <FormField
          label={t('first_name')}
          value={formData.firstName}
          onChangeText={(text) => setFormData({ ...formData, firstName: text })}
          error={!!errors.firstName}
          nextField={lastNameRef}
          autoCapitalize="words"
          disabled={loading}
        />
        {errors.firstName && <HelperText type="error">{errors.firstName}</HelperText>}
        
        <FormField
          ref={lastNameRef}
          label={t('last_name')}
          value={formData.lastName}
          onChangeText={(text) => setFormData({ ...formData, lastName: text })}
          error={!!errors.lastName}
          nextField={phoneNumberRef}
          autoCapitalize="words"
          disabled={loading}
        />
        {errors.lastName && <HelperText type="error">{errors.lastName}</HelperText>}
        
        <FormField
          ref={phoneNumberRef}
          label={t('phone_number')}
          value={formData.phoneNumber}
          onChangeText={(text) => setFormData({ ...formData, phoneNumber: text })}
          keyboardType="phone-pad"
          error={!!errors.phoneNumber}
          nextField={passwordRef}
          disabled={loading}
        />
        {errors.phoneNumber && <HelperText type="error">{errors.phoneNumber}</HelperText>}
        
        <FormField
          ref={passwordRef}
          label={t('password')}
          value={formData.password}
          onChangeText={(text) => setFormData({ ...formData, password: text })}
          secureTextEntry={!showPassword}
          error={!!errors.password}
          nextField={confirmPasswordRef}
          disabled={loading}
          right={
            <TextInput.Icon
              icon={showPassword ? 'eye-off' : 'eye'}
              onPress={() => !loading && setShowPassword(!showPassword)}
            />
          }
        />
        {errors.password && <HelperText type="error">{errors.password}</HelperText>}
        
        <FormField
          ref={confirmPasswordRef}
          label={t('confirm_password')}
          value={formData.confirmPassword}
          onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
          secureTextEntry={!showConfirmPassword}
          error={!!errors.confirmPassword}
          onSubmitEditing={() => {
            Keyboard.dismiss();
            handleSubmit();
          }}
          disabled={loading}
          right={
            <TextInput.Icon
              icon={showConfirmPassword ? 'eye-off' : 'eye'}
              onPress={() => !loading && setShowConfirmPassword(!showConfirmPassword)}
            />
          }
        />
        {errors.confirmPassword && <HelperText type="error">{errors.confirmPassword}</HelperText>}
        
        <Button
          mode="contained"
          onPress={handleSubmit}
          style={styles.button}
          loading={loading}
          disabled={loading}
        >
          {loading ? t('creating_account') : t('sign_up')}
        </Button>
        
        <View style={styles.footer}>
          <Text>{t('already_have_account')} </Text>
          <TouchableOpacity 
            onPress={() => !loading && navigation.navigate('Login')}
            disabled={loading}
          >
            <Text style={[styles.link, loading && styles.disabledLink]}>{t('login')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFCF2',
  },
  scrollContainer: {
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#403D39',
    textAlign: 'center',
  },
  input: {
    marginBottom: 10,
    backgroundColor: 'transparent',
  },
  button: {
    marginTop: 20,
    marginBottom: 10,
    backgroundColor: '#403D39',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  link: {
    color: '#EB5E28',
    fontWeight: 'bold',
  },
  disabledLink: {
    opacity: 0.5,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 252, 242, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#403D39',
    fontWeight: 'bold',
  },
});

export default SignupScreen;
