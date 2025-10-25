const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const Database = require('./electron-database');

let mainWindow;
let db;

const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'electron-preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    frame: true,
    autoHideMenuBar: true,
  });

  if (isDev) {
    // 🧩 Load from Vite dev server during development
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // 📦 Load local index.html after build
    mainWindow.loadFile(path.join(__dirname, 'electron-index-final.html'));
  }
}

app.whenReady().then(() => {
  db = new Database();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    db.close();
    app.quit();
  }
});

/* ================= IPC HANDLERS ================= */

// Shop Setup
ipcMain.handle('create-shop', async (_, shopName) => db.createShop(shopName));
ipcMain.handle('get-shop', async () => db.getShop());
ipcMain.handle('update-shop', async (_, data) => db.updateShop(data));

// Plans
ipcMain.handle('get-plans', async () => db.getPlans());
ipcMain.handle('select-plan', async (_, planId) => db.selectPlan(planId));

// License
ipcMain.handle('save-license', async (_, licenseData) => db.saveLicense(licenseData));
ipcMain.handle('verify-license', async (_, licenseKey) => db.verifyLicense(licenseKey));
ipcMain.handle('get-license', async () => db.getLicense());

// Users
ipcMain.handle('create-user', async (_, userData) => db.createUser(userData));
ipcMain.handle('login', async (_, credentials) => db.login(credentials));
ipcMain.handle('get-users', async () => db.getUsers());
ipcMain.handle('update-user', async (_, userId, userData) => db.updateUser(userId, userData));
ipcMain.handle('delete-user', async (_, userId) => db.deleteUser(userId));

// Products
ipcMain.handle('create-product', async (_, productData) => db.createProduct(productData));
ipcMain.handle('get-products', async () => db.getProducts());
ipcMain.handle('update-product', async (_, productId, productData) => db.updateProduct(productId, productData));
ipcMain.handle('delete-product', async (_, productId) => db.deleteProduct(productId));
ipcMain.handle('search-products', async (_, query) => db.searchProducts(query));

// Suppliers
ipcMain.handle('create-supplier', async (_, supplierData) => db.createSupplier(supplierData));
ipcMain.handle('get-suppliers', async (_, showCounterOnly = false) => db.getSuppliers(showCounterOnly));
ipcMain.handle('update-supplier', async (_, supplierId, supplierData) => db.updateSupplier(supplierId, supplierData));
ipcMain.handle('delete-supplier', async (_, supplierId) => db.deleteSupplier(supplierId));

// Inventory
ipcMain.handle('create-inventory-entry', async (_, entryData) => db.createInventoryEntry(entryData));
ipcMain.handle('get-inventory', async () => db.getInventory());
ipcMain.handle('get-supplier-history', async (_, supplierId) => db.getSupplierHistory(supplierId));
ipcMain.handle('update-inventory-entry', async (_, entryId, entryData) => db.updateInventoryEntry(entryId, entryData));
ipcMain.handle('delete-inventory-entry', async (_, entryId) => db.deleteInventoryEntry(entryId));

// Orders
ipcMain.handle('create-order', async (_, orderData) => db.createOrder(orderData));
ipcMain.handle('get-orders', async (_, filters) => db.getOrders(filters));
ipcMain.handle('get-order', async (_, orderId) => db.getOrder(orderId));

// Analytics
ipcMain.handle('get-analytics', async (_, dateRange) => db.getAnalytics(dateRange));

// Settings
ipcMain.handle('get-settings', async () => db.getSettings());
ipcMain.handle('update-settings', async (_, settings) => db.updateSettings(settings));

// Print receipt
ipcMain.handle('print-receipt', async (_, receiptData) => {
  // Renderer will handle actual printing
  return { success: true };
});
