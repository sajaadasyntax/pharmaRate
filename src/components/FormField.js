import React, { forwardRef } from 'react';
import { TextInput } from 'react-native-paper';
import { StyleSheet } from 'react-native';

/**
 * A form field component that handles keyboard navigation between fields
 */
const FormField = forwardRef(({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
  secureTextEntry = false,
  style,
  error = false,
  disabled = false,
  multiline = false,
  numberOfLines = 1,
  right,
  nextField = null,
  onSubmitEditing = null,
  returnKeyType = null,
  blurOnSubmit = null,
  autoCapitalize = 'none',
  ...props
}, ref) => {
  // Determine returnKeyType and blurOnSubmit based on whether there's a next field
  const calculatedReturnKeyType = returnKeyType || (nextField ? 'next' : 'done');
  const calculatedBlurOnSubmit = blurOnSubmit !== null ? blurOnSubmit : !nextField;
  
  // Handle submission (Enter key)
  const handleSubmitEditing = () => {
    if (nextField && nextField.current) {
      nextField.current.focus();
    }
    
    if (onSubmitEditing) {
      onSubmitEditing();
    }
  };
  
  return (
    <TextInput
      ref={ref}
      label={label}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      secureTextEntry={secureTextEntry}
      style={[styles.input, style]}
      error={error}
      disabled={disabled}
      multiline={multiline}
      numberOfLines={numberOfLines}
      right={right}
      returnKeyType={calculatedReturnKeyType}
      blurOnSubmit={calculatedBlurOnSubmit}
      onSubmitEditing={handleSubmitEditing}
      autoCapitalize={autoCapitalize}
      {...props}
    />
  );
});

const styles = StyleSheet.create({
  input: {
    marginBottom: 16,
    backgroundColor: 'transparent',
  },
});

export default FormField;
