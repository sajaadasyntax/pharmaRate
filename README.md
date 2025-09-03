# Tijarah

A mobile application for creating and managing invoices, tracking payments, and managing customers.

## Features

- Invoice generation and sharing
- Customer management
- Payment tracking
- Exchange rate tracking
- Multilingual support (English and Arabic)
- Dark mode support

## PDF Invoice Generation

The app now supports generating and sharing PDF invoices. When viewing an invoice, you can tap the "Share" button to:

1. Generate a PDF version of the invoice
2. Share it via the device's native share options (email, messaging apps, etc.)

### Implementation Details

- PDF generation is handled by `expo-print`
- File management is handled by `expo-file-system`
- Sharing functionality is provided by `expo-sharing`
- The invoice template is converted to HTML and then to PDF
- The PDF includes all invoice details including:
  - Business information
  - Customer details
  - Invoice items
  - Pricing information
  - Payment status

### Required Permissions

For Android:
- The app requires storage permissions to save and share PDF files
- These permissions are already included in the AndroidManifest.xml

For iOS:
- When building for iOS, add the following to Info.plist:
```xml
<key>NSDocumentsFolderUsageDescription</key>
<string>This app needs access to save invoice PDFs.</string>
<key>UIFileSharingEnabled</key>
<string>TRUE</string>
```

## Installation

1. Clone the repository
2. Install dependencies:
```
npm install
```
3. Start the app:
```
npm start
```

## Development

To run the app on Android:
```
npm run android
```

To run the app on iOS:
```
npm run ios
```