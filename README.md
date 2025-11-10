# Rudraksha & Spiritual Items E-commerce Website

A complete e-commerce website for selling rudraksha and spiritual items, built with HTML, CSS, and JavaScript.

## Features

- **Admin Authentication**: Secure login/register system with username and password protection
- **Product Management**: Full CRUD operations for products (Create, Read, Update, Delete)
- **Drag & Drop Image Upload**: Upload product images by dragging and dropping or clicking to browse
- **Bulk Ordering**: Add multiple quantities of products directly from product cards
- **Shopping Cart**: Add items to cart, update quantities, remove items
- **Sort Products**: Sort by name (A-Z, Z-A) or price (Low to High, High to Low)
- **Checkout**: Google Form-styled enquiry form for order submission
- **Devotional Theme**: Beautiful spiritual-themed background images
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Local Storage**: All data persists in browser's localStorage

## File Structure

```
├── index.html          # Main shop page
├── admin-login.html    # Admin login/register page
├── admin.html          # Admin panel for product management (protected)
├── styles.css          # Main stylesheet
├── admin.css           # Admin page styles
├── script.js           # Main page functionality (cart, products, sorting)
├── admin.js            # Admin CRUD operations & image upload
├── checkout.js         # Checkout form handling
├── auth.js             # Authentication system
└── README.md           # This file
```

## Getting Started

1. Open `index.html` in your web browser to view the shop
2. To access admin panel:
   - Go to `admin-login.html`
   - Default credentials: username: `admin`, password: `admin123`
   - Or register a new admin account
3. After login, you'll be redirected to `admin.html` to manage products

## Setting Up Google Form Integration

The checkout form submits to a Google Form. Follow these steps to set it up:

### Step 1: Create a Google Form

1. Go to [Google Forms](https://forms.google.com)
2. Create a new form with these fields:
   - **Name** (Short answer text)
   - **Email** (Short answer text)
   - **Phone** (Short answer text)
   - **Address** (Paragraph text)
   - **Order Summary** (Paragraph text)
   - **Total Amount** (Short answer text)

### Step 2: Get Your Form URL and Entry IDs

1. Click "Send" button in your Google Form
2. Copy the form link - it will look like:
   ```
   https://docs.google.com/forms/d/e/FORM_ID/viewform
   ```
3. Replace `viewform` with `formResponse` to get the submission URL:
   ```
   https://docs.google.com/forms/d/e/FORM_ID/formResponse
   ```

### Step 3: Get Entry IDs

To get entry IDs for each field:

**Method 1: Inspect Form HTML**
1. Open your Google Form
2. Right-click on a field and select "Inspect"
3. Look for `name="entry.XXXXXXX"` in the HTML
4. Note down the entry ID (e.g., `entry.123456789`)

**Method 2: Use Pre-filled Link**
1. In Google Forms, click the three dots menu (⋮)
2. Select "Get pre-filled link"
3. Fill in sample data and get the link
4. The URL will contain entry IDs as parameters

### Step 4: Update checkout.js

1. Open `checkout.js`
2. Update the `GOOGLE_FORM_URL` constant with your form's submission URL:
   ```javascript
   const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/YOUR_FORM_ID/formResponse';
   ```

3. Replace all `entry.XXXXXXX` placeholders with your actual entry IDs:
   ```javascript
   params.append('entry.123456789', formData.customerName); // Replace with your entry ID
   params.append('entry.987654321', formData.customerEmail); // Replace with your entry ID
   // ... and so on for all fields
   ```

### Step 5: Enable Pre-filled Links (Optional but Recommended)

1. In your Google Form settings, enable "Collect email addresses" if needed
2. The form will accept URL parameters to pre-fill fields

## Usage

### Adding Products (Admin)

1. Navigate to `admin-login.html` and login
2. Fill in the product form:
   - **Image**: Drag & drop an image file OR click to browse OR enter image URL
   - **Name**: Product name
   - **Price**: Product price in ₹
   - **Description**: Product description
3. Click "Add Product"

**Note**: Images uploaded via drag & drop are converted to base64 and stored locally. For production, consider using a cloud storage service.

### Editing Products

1. In the admin panel, find the product you want to edit
2. Click the "Edit" button
3. Modify the fields in the form
4. Click "Update Product"

### Deleting Products

1. In the admin panel, find the product you want to delete
2. Click the "Delete" button
3. Confirm the deletion

### Shopping

1. Browse products on the main page (`index.html`)
2. Use the "Sort by" dropdown to organize products by name or price
3. Select quantity for bulk orders directly on the product card
4. Click "Add to Cart" to add the specified quantity
5. Click the cart icon in the header to view your cart
6. Adjust quantities or remove items as needed
7. Click "Checkout" to fill the enquiry form
8. Submit the form to place your order

## Data Storage

All data is stored in the browser's localStorage:
- Products are stored under the key `'products'`
- Cart items are stored under the key `'cart'`
- Admin credentials are stored under the key `'admin'`
- Login status is stored in sessionStorage under `'adminLoggedIn'`

**Note**: Data is stored locally in the browser. If you clear browser data, all products, cart items, and admin credentials will be lost. For production use, consider implementing a backend database and proper authentication system.

## Customization

### Changing Colors

Edit the gradient colors in `styles.css`:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Adding Sample Products

The website comes with 3 sample products. You can:
- Delete them from the admin panel
- Modify them
- Add your own products

## Browser Compatibility

Works on all modern browsers:
- Chrome
- Firefox
- Safari
- Edge

## Notes

- Product images must be accessible via URL (hosted online)
- The Google Form integration requires proper entry IDs to work correctly
- For production deployment, consider adding a backend server for better data management

## Support

If you encounter any issues:
1. Check browser console for errors
2. Verify Google Form URL and entry IDs are correct
3. Ensure product image URLs are accessible
4. Check that localStorage is enabled in your browser

