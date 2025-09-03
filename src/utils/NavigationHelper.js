/**
 * Navigation helper utility to handle nested navigation
 */

/**
 * Navigate to a screen in a specific tab
 * @param {object} navigation - Navigation object
 * @param {string} tab - Tab name to navigate to
 * @param {string} screen - Screen name within the tab
 * @param {object} params - Parameters to pass to the screen
 */
export const navigateToTabScreen = (navigation, tab, screen, params = {}) => {
  // Use the correct nested navigation format
  navigation.navigate(tab, {
    screen: screen,
    params: params
  });
};

/**
 * Navigate to the invoice detail screen from anywhere in the app
 * @param {object} navigation - Navigation object
 * @param {string} invoiceId - ID of the invoice to view
 */
export const navigateToInvoiceDetail = (navigation, invoiceId) => {
  navigateToTabScreen(navigation, 'Invoices', 'InvoiceDetail', { invoiceId });
};

/**
 * Navigate to the customer detail screen from anywhere in the app
 * @param {object} navigation - Navigation object
 * @param {string} customerId - ID of the customer to view
 */
export const navigateToCustomerDetail = (navigation, customerId) => {
  navigateToTabScreen(navigation, 'Customers', 'CustomerDetail', { customerId });
};

/**
 * Navigate to the product detail screen from anywhere in the app
 * @param {object} navigation - Navigation object
 * @param {string} productId - ID of the product to view
 */
export const navigateToProductDetail = (navigation, productId) => {
  navigateToTabScreen(navigation, 'Products', 'ProductDetail', { productId });
};

/**
 * Navigate back or to a fallback screen if not possible
 * @param {object} navigation - Navigation object
 * @param {string} fallbackTab - Tab to navigate to if can't go back
 * @param {string} fallbackScreen - Screen to navigate to if can't go back
 */
export const navigateBack = (navigation, fallbackTab = 'Home', fallbackScreen = null) => {
  if (navigation.canGoBack()) {
    navigation.goBack();
  } else if (fallbackScreen) {
    navigateToTabScreen(navigation, fallbackTab, fallbackScreen);
  } else {
    navigation.navigate(fallbackTab);
  }
};
