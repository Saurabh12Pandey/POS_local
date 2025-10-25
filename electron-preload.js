const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Shop
  createShop: (shopName) => ipcRenderer.invoke('create-shop', shopName),
  getShop: () => ipcRenderer.invoke('get-shop'),
  updateShop: (data) => ipcRenderer.invoke('update-shop', data),

  // Plans
  getPlans: () => ipcRenderer.invoke('get-plans'),
  selectPlan: (planId) => ipcRenderer.invoke('select-plan', planId),

  // License
  saveLicense: (licenseData) => ipcRenderer.invoke('save-license', licenseData),
  verifyLicense: (licenseKey) => ipcRenderer.invoke('verify-license', licenseKey),
  getLicense: () => ipcRenderer.invoke('get-license'),

  // Users
  createUser: (userData) => ipcRenderer.invoke('create-user', userData),
  login: (credentials) => ipcRenderer.invoke('login', credentials),
  getUsers: () => ipcRenderer.invoke('get-users'),
  updateUser: (userId, userData) => ipcRenderer.invoke('update-user', userId, userData),
  deleteUser: (userId) => ipcRenderer.invoke('delete-user', userId),

  // Products
  createProduct: (productData) => ipcRenderer.invoke('create-product', productData),
  getProducts: () => ipcRenderer.invoke('get-products'),
  updateProduct: (productId, productData) => ipcRenderer.invoke('update-product', productId, productData),
  deleteProduct: (productId) => ipcRenderer.invoke('delete-product', productId),
  searchProducts: (query) => ipcRenderer.invoke('search-products', query),

  // Suppliers
  createSupplier: (supplierData) => ipcRenderer.invoke('create-supplier', supplierData),
  getSuppliers: (showCounterOnly) => ipcRenderer.invoke('get-suppliers', showCounterOnly),
  updateSupplier: (supplierId, supplierData) => ipcRenderer.invoke('update-supplier', supplierId, supplierData),
  deleteSupplier: (supplierId) => ipcRenderer.invoke('delete-supplier', supplierId),

  // Inventory
  createInventoryEntry: (entryData) => ipcRenderer.invoke('create-inventory-entry', entryData),
  getInventory: () => ipcRenderer.invoke('get-inventory'),
  getSupplierHistory: (supplierId) => ipcRenderer.invoke('get-supplier-history', supplierId),
  updateInventoryEntry: (entryId, entryData) => ipcRenderer.invoke('update-inventory-entry', entryId, entryData),
  deleteInventoryEntry: (entryId) => ipcRenderer.invoke('delete-inventory-entry', entryId),

  // Orders
  createOrder: (orderData) => ipcRenderer.invoke('create-order', orderData),
  getOrders: (filters) => ipcRenderer.invoke('get-orders', filters),
  getOrder: (orderId) => ipcRenderer.invoke('get-order', orderId),

  // Analytics
  getAnalytics: (dateRange) => ipcRenderer.invoke('get-analytics', dateRange),

  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  updateSettings: (settings) => ipcRenderer.invoke('update-settings', settings),

  // Print
  printReceipt: (receiptData) => ipcRenderer.invoke('print-receipt', receiptData),
});
