import React, { useState, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Keyboard, ScrollView } from 'react-native';
import { Button, Text, HelperText, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../../components/Logo';
import FormField from '../../components/FormField';
import { useLanguage } from '../../localization/LanguageContext';

const LoginScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const { login, loading } = useAuth();
  const scrollViewRef = useRef(null);
  
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Reference for password input
  const passwordRef = useRef(null);
  
  // Function to scroll to password input
  const scrollToPassword = () => {
    // Use a simpler approach without measure
    if (scrollViewRef.current) {
      // Just scroll down a bit to ensure the password field is visible
      setTimeout(() => {
        scrollViewRef.current.scrollTo({
          y: 150, // Approximate position that should work on most screens
          animated: true,
        });
      }, 100);
    }
  };

  const handleSubmit = async () => {
    // Form validation
    if (!phoneNumber.trim()) {
      setError(t('phone_required'));
      return;
    }
    if (!password) {
      setError(t('password_required'));
      return;
    }

    // Attempt login
    const result = await login({
      phoneNumber: phoneNumber.trim(),
      password
    });

    // Handle login result
    if (result.success) {
      // The AuthContext will handle updating the authentication state
      // and automatic navigation will happen based on the authentication state
    } else if (result.needsVerification) {
      // If account is not verified, navigate to verification screen
      navigation.navigate('VerifyPhone', {
        phoneNumber: phoneNumber.trim(),
        verificationCode: result.verificationCode
      });
    } else {
      // Show error message
      setError(result.error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <View style={styles.logoContainer}>
            <Logo width={180} />
          </View>
          
          <Text style={styles.title}>{t('login')}</Text>
          
          {error ? <HelperText type="error" style={styles.errorMessage}>{error}</HelperText> : null}
          
                  <FormField
          label={t('phone_number')}
          value={phoneNumber}
          onChangeText={(text) => {
            setPhoneNumber(text);
            setError('');
          }}
          keyboardType="phone-pad"
          nextField={passwordRef}
        />
        
        <FormField
          ref={passwordRef}
          label={t('password')}
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setError('');
          }}
          secureTextEntry={!showPassword}
          onSubmitEditing={() => {
            Keyboard.dismiss();
            handleSubmit();
          }}
          right={
            <TextInput.Icon
              icon={showPassword ? 'eye-off' : 'eye'}
              onPress={() => setShowPassword(!showPassword)}
            />
          }
        />
        
        <Button
            mode="contained"
            onPress={handleSubmit}
            style={styles.loginButton}
            loading={loading}
            disabled={loading}
          >
            {t('login')}
          </Button>
          
          <View style={styles.footer}>
            <Text>{t('dont_have_account')} </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.link}>{t('sign_up')}</Text>
            </TouchableOpacity>
          </View>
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
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#403D39',
    textAlign: 'center',
  },
  input: {
    marginBottom: 16,
    backgroundColor: 'transparent',
  },
  loginButton: {
    marginTop: 10,
    backgroundColor: '#403D39',
  },
  errorMessage: {
    textAlign: 'center',
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
    marginBottom: 20,
  },
  link: {
    color: '#EB5E28',
    fontWeight: 'bold',
  },
});

export default LoginScreen;
