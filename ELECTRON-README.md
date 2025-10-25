# AECBYTE POS - Complete Restaurant POS System

A complete local POS (Point of Sale) application for restaurants built with Electron, Node.js, and SQLite.

## Features

- Local SQLite database (no internet required)
- Multi-user support (Admin & Counter users)
- License-based activation system
- Complete product management
- Inventory & supplier tracking with Udhar (credit) management
- Real-time billing with fractional quantities
- 80mm thermal receipt printing
- GST-inclusive pricing (no GST breakup on receipts)
- Analytics dashboard
- Low stock alerts
- Order history and management

## Project Structure

```
aecbyte-pos/
├── package.json                 # Dependencies and build config
├── electron/
│   ├── main.js                 # Electron main process
│   ├── preload.js              # IPC bridge
│   └── database.js             # SQLite database layer
├── src/
│   ├── index.html              # Main HTML file
│   ├── styles.css              # Swiggy-inspired styles
│   ├── renderer.js             # Main renderer & setup flow
│   ├── renderer-products.js    # Product management
│   ├── renderer-suppliers.js   # Supplier management
│   ├── renderer-inventory.js   # Inventory management
│   ├── renderer-users.js       # User management
│   ├── renderer-pos.js         # Counter POS system
│   ├── renderer-orders.js      # Orders management
│   └── renderer-settings.js    # Settings & license
└── assets/
    └── logo.png                # App logo (optional)
```

## Setup Instructions

### 1. Create Project Folder

```bash
mkdir aecbyte-pos
cd aecbyte-pos
```

### 2. Copy Files

Copy all the provided files into the following structure:

- `package.json` → root folder
- `electron/main.js` → electron folder
- `electron/preload.js` → electron folder
- `electron/database.js` → electron folder
- `src/index.html` → src folder (use electron-index-final.html as index.html)
- `src/styles.css` → src folder
- `src/renderer.js` → src folder
- `src/renderer-products.js` → src folder
- `src/renderer-suppliers.js` → src folder
- `src/renderer-inventory.js` → src folder
- `src/renderer-users.js` → src folder
- `src/renderer-pos.js` → src folder
- `src/renderer-orders.js` → src folder
- `src/renderer-settings.js` → src folder

### 3. Install Dependencies

```bash
npm install
```

This will install:
- `electron` - Desktop app framework
- `better-sqlite3` - Fast SQLite database
- `electron-store` - Settings persistence
- `electron-builder` - App packaging

### 4. Run Development Mode

```bash
npm run dev
```

The application will start and show the AECBYTE splash screen.

## First Time Setup Flow

1. **Splash Screen** - Click "Continue"
2. **Enter Shop Name** - Creates local database
3. **Select Plan** - Choose Basic/Standard/Premium
4. **Payment Screen** - Shows bank details, enter reference ID
5. **Create Admin Profile** - Set up first admin user
6. **Login** - Use admin credentials to access dashboard

## Manual Payment Verification

Since there's no online payment integration:

1. User sees bank details on screen
2. User makes bank transfer manually
3. User enters payment reference ID
4. Admin verifies payment by phone/WhatsApp
5. Admin provides 16-digit license key
6. Admin can remotely activate via AnyDesk if needed

## Admin Features

- **Dashboard** - Sales analytics, top products, low stock alerts
- **Products** - Add/edit products with units, prices, GST rates
- **Inventory** - Track supplier deliveries, udhar, advance payments
- **Suppliers** - Manage supplier details and delivery history
- **Users** - Create counter users with role assignment
- **Orders** - View all orders, reprint receipts
- **Settings** - Shop info, license activation, app settings

## Counter User Features

- **POS** - Quick billing with product search
- **Cart Management** - Add/remove items, adjust quantities (including decimals)
- **Checkout** - Complete orders with payment method
- **Receipt Printing** - 80mm thermal receipt (GST-inclusive, no breakup)
- **Order History** - View recent orders, reprint receipts

## Product Units & Fractional Billing

Products support multiple units:
- Piece (whole numbers)
- Kilogram (kg) - decimals allowed
- Gram (g) - decimals allowed
- Liter (l) - decimals allowed
- Milliliter (ml) - decimals allowed

Example: If 1 kg costs ₹380, counter user can bill:
- 0.5 kg = ₹190
- 250 g = ₹95
- 1.5 kg = ₹570

## Supplier & Inventory Management

Admin can:
- Create suppliers with contact details
- Record deliveries (product, quantity, amount)
- Track payments: paid, due (udhar), advance
- View supplier history with all transactions
- Edit past entries to update balances
- Mark suppliers as "Show to Counter" for counter users

Counter users can:
- See suppliers marked for counter access
- Use supplier for entries
- Cannot edit supplier master data

## Receipt Printing

Receipts are 80mm width and include:
- Shop name (AECBYTE branding)
- Order number and date
- Customer details (if provided)
- Items with quantities and prices
- **Total amount (GST-inclusive, no breakup shown)**
- Payment method
- Footer text

Note: GST is calculated internally but NOT shown on receipt as per requirements.

## Plans & Features

### Basic Plan - ₹6,999/year
- Up to 50 products
- Up to 2 users
- Product photos & descriptions
- Basic billing & invoicing
- GST calculations

### Standard Plan - ₹9,999/year
- Up to 200 products
- Up to 3 users
- Everything in Basic
- Analytics dashboard
- Inventory management (30 items)
- Low stock alerts
- Credit (Udhar) tracking
- Bulk import & data export

### Premium Plan - ₹13,999/year
- Unlimited products
- Unlimited users
- Everything in Standard
- Unlimited inventory management
- Advanced analytics & forecasting
- Custom reports
- Priority support

## Database Location

The SQLite database is stored at:
- Windows: `C:\Users\{Username}\AppData\Roaming\aecbyte-pos\pos.db`
- macOS: `~/Library/Application Support/aecbyte-pos/pos.db`
- Linux: `~/.config/aecbyte-pos/pos.db`

## Building Production App

### Windows
```bash
npm run build:win
```
Output: `dist/AECBYTE POS Setup.exe`

### macOS
```bash
npm run build:mac
```
Output: `dist/AECBYTE POS.dmg`

### Linux
```bash
npm run build:linux
```
Output: `dist/AECBYTE POS.AppImage`

## Troubleshooting

### Database Issues
If you encounter database errors:
1. Close the app completely
2. Delete the database file (see location above)
3. Restart the app - database will be recreated

### Receipt Printing
For thermal printers:
1. Install printer drivers
2. Set as default printer in Windows/macOS
3. Configure as 80mm receipt printer
4. Test print from app

### License Activation
If license activation fails:
1. Verify 16-digit key is correct
2. Contact admin for verification
3. Admin can remotely activate via AnyDesk

## Technical Details

- **Framework**: Electron 28+
- **Database**: SQLite via better-sqlite3
- **UI**: Vanilla JavaScript (no framework overhead)
- **Styling**: Custom CSS inspired by Swiggy design
- **Architecture**: Multi-process (main + renderer)
- **Data**: Fully local, no cloud dependency
- **Security**: SHA-256 password hashing

## Color Scheme (Swiggy-inspired)

- Primary Orange: #FC8019
- Success Green: #60B246
- Accent Red: #E23744
- Text Dark: #282C3F
- Text Light: #686B78

## Future Enhancements

- Barcode scanner support
- Kitchen display system (KDS)
- Table management
- Online ordering integration
- WhatsApp receipt sharing
- Cloud backup option
- Multi-location support

## Support

For technical support or license issues:
- Email: support@aecbyte.com
- Phone: [Add phone number]
- Website: [Add website]

## License

Proprietary software by AECBYTE. Requires valid license key for activation.

---

**Built with ❤️ by AECBYTE**
