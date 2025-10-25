// Global state
let currentUser = null;
let currentPage = 'splash';
let cart = [];
let selectedPlan = null;

// Initialize app
window.addEventListener('DOMContentLoaded', async () => {
  await checkSetupStatus();
});

// Check setup status and navigate accordingly
async function checkSetupStatus() {
  try {
    const shop = await window.electronAPI.getShop();

    if (!shop) {
      showSplashScreen();
    } else {
      const license = await window.electronAPI.getLicense();

      if (!license || !license.is_verified) {
        if (!license) {
          showPlanSelection();
        } else {
          showPaymentScreen();
        }
      } else {
        // Check if admin user exists
        const users = await window.electronAPI.getUsers();
        const adminUser = users.find(u => u.role === 'admin');

        if (!adminUser) {
          showProfileCreation();
        } else {
          showLoginScreen();
        }
      }
    }
  } catch (error) {
    console.error('Setup check error:', error);
    showSplashScreen();
  }
}

// Splash Screen
function showSplashScreen() {
  currentPage = 'splash';
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="splash-screen">
      <div class="splash-logo">AECBYTE</div>
      <div class="splash-tagline">Restaurant POS System</div>
      <button class="btn btn-primary" onclick="showShopSetup()">Continue</button>
    </div>
  `;
}

// Shop Setup
function showShopSetup() {
  currentPage = 'shopSetup';
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="setup-page">
      <h1 class="setup-title">Enter your shop name</h1>
      <p class="setup-subtitle">This will create a local database for your shop</p>
      <form onsubmit="handleShopSetup(event)">
        <div class="form-group">
          <label class="form-label">Shop Name</label>
          <input type="text" class="form-input" id="shopName" required placeholder="e.g., My Restaurant">
        </div>
        <button type="submit" class="btn btn-primary">Continue</button>
      </form>
    </div>
  `;
}

async function handleShopSetup(event) {
  event.preventDefault();
  const shopName = document.getElementById('shopName').value;

  try {
    await window.electronAPI.createShop(shopName);
    showPlanSelection();
  } catch (error) {
    alert('Error creating shop: ' + error.message);
  }
}

// Plan Selection
async function showPlanSelection() {
  currentPage = 'planSelection';
  const plans = await window.electronAPI.getPlans();

  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="setup-page" style="max-width: 1000px;">
      <h1 class="setup-title">Select a plan</h1>
      <p class="setup-subtitle">Choose the plan that best fits your business needs</p>
      <div class="plans-grid">
        ${plans.map(plan => `
          <div class="plan-card ${selectedPlan === plan.id ? 'selected' : ''}" onclick="selectPlan('${plan.id}')">
            <div class="plan-name">${plan.name}</div>
            <div class="plan-price">₹${plan.price} <span>/year</span></div>
            <ul class="plan-features">
              ${plan.features.map(feature => `<li>${feature}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
      <div class="text-center">
        <button class="btn btn-primary" onclick="handlePlanSelection()" ${!selectedPlan ? 'disabled' : ''}>
          Continue to Payment
        </button>
      </div>
    </div>
  `;
}

function selectPlan(planId) {
  selectedPlan = planId;
  showPlanSelection();
}

async function handlePlanSelection() {
  if (!selectedPlan) return;

  try {
    await window.electronAPI.selectPlan(selectedPlan);
    showPaymentScreen();
  } catch (error) {
    alert('Error selecting plan: ' + error.message);
  }
}

// Payment Screen
async function showPaymentScreen() {
  currentPage = 'payment';
  const shop = await window.electronAPI.getShop();
  const plans = await window.electronAPI.getPlans();
  const selectedPlanData = plans.find(p => p.id === shop.plan_id);

  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="setup-page">
      <h1 class="setup-title">Manual Payment — Bank details below</h1>
      <p class="setup-subtitle">After paying, call to verify. Admin will issue a 16-digit license key.</p>

      <div class="bank-details">
        <div class="bank-detail-row">
          <span class="bank-detail-label">Bank Name:</span>
          <span class="bank-detail-value">State Bank of India</span>
        </div>
        <div class="bank-detail-row">
          <span class="bank-detail-label">Account Number:</span>
          <span class="bank-detail-value">1234567890</span>
        </div>
        <div class="bank-detail-row">
          <span class="bank-detail-label">IFSC Code:</span>
          <span class="bank-detail-value">SBIN0001234</span>
        </div>
        <div class="bank-detail-row">
          <span class="bank-detail-label">Account Holder:</span>
          <span class="bank-detail-value">AECBYTE POS SYSTEMS</span>
        </div>
        <div class="bank-detail-row">
          <span class="bank-detail-label">Amount:</span>
          <span class="bank-detail-value">₹${selectedPlanData.price}</span>
        </div>
      </div>

      <form onsubmit="handlePaymentSubmit(event)">
        <div class="form-group">
          <label class="form-label">Payment Reference / License ID</label>
          <input type="text" class="form-input" id="referenceId" required
                 placeholder="Enter your payment reference">
        </div>

        <div class="form-group">
          <label class="form-label">16-Digit License Key (if received)</label>
          <input type="text" class="form-input" id="licenseKey"
                 placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="16">
          <small style="color: var(--text-light);">Leave empty if not yet received from admin</small>
        </div>

        <button type="submit" class="btn btn-primary">Submit</button>
      </form>
    </div>
  `;
}

async function handlePaymentSubmit(event) {
  event.preventDefault();
  const referenceId = document.getElementById('referenceId').value;
  const licenseKey = document.getElementById('licenseKey').value;

  try {
    await window.electronAPI.saveLicense({ referenceId, licenseKey });

    if (licenseKey && licenseKey.length === 16) {
      const result = await window.electronAPI.verifyLicense(licenseKey);
      if (result.verified) {
        showProfileCreation();
      } else {
        alert('Invalid license key. Please contact admin.');
      }
    } else {
      alert('Payment reference saved. Please wait for admin to verify and provide license key.');
    }
  } catch (error) {
    alert('Error saving payment info: ' + error.message);
  }
}

// Profile Creation
function showProfileCreation() {
  currentPage = 'profileCreation';
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="setup-page">
      <h1 class="setup-title">Create your admin profile</h1>
      <p class="setup-subtitle">Set up your admin account to get started</p>

      <form onsubmit="handleProfileCreation(event)">
        <div class="form-group">
          <label class="form-label">First Name</label>
          <input type="text" class="form-input" id="firstName" required>
        </div>

        <div class="form-group">
          <label class="form-label">Last Name</label>
          <input type="text" class="form-input" id="lastName" required>
        </div>

        <div class="form-group">
          <label class="form-label">Email (Optional)</label>
          <input type="email" class="form-input" id="email">
        </div>

        <div class="form-group">
          <label class="form-label">Phone Number (Optional)</label>
          <input type="tel" class="form-input" id="phone">
        </div>

        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" class="form-input" id="password" required minlength="6">
        </div>

        <div class="form-group">
          <label class="form-label">Confirm Password</label>
          <input type="password" class="form-input" id="confirmPassword" required>
        </div>

        <button type="submit" class="btn btn-primary">Create Account</button>
      </form>
    </div>
  `;
}

async function handleProfileCreation(event) {
  event.preventDefault();

  const firstName = document.getElementById('firstName').value;
  const lastName = document.getElementById('lastName').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  if (password !== confirmPassword) {
    alert('Passwords do not match');
    return;
  }

  try {
    await window.electronAPI.createUser({
      firstName,
      lastName,
      email,
      phone,
      password,
      role: 'admin'
    });

    alert('Account created successfully! Please login.');
    showLoginScreen();
  } catch (error) {
    alert('Error creating account: ' + error.message);
  }
}

// Login Screen
function showLoginScreen() {
  currentPage = 'login';
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="setup-page">
      <h1 class="setup-title">Login</h1>
      <p class="setup-subtitle">Counter users: wait for admin to create your account</p>

      <form onsubmit="handleLogin(event)">
        <div class="form-group">
          <label class="form-label">Email or Phone</label>
          <input type="text" class="form-input" id="loginIdentifier" required>
        </div>

        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" class="form-input" id="loginPassword" required>
        </div>

        <button type="submit" class="btn btn-primary">Login</button>
      </form>
    </div>
  `;
}

async function handleLogin(event) {
  event.preventDefault();

  const identifier = document.getElementById('loginIdentifier').value;
  const password = document.getElementById('loginPassword').value;

  try {
    const result = await window.electronAPI.login({ identifier, password });

    if (result.success) {
      currentUser = result.user;

      if (result.user.role === 'admin') {
        showAdminDashboard();
      } else {
        showCounterPOS();
      }
    } else {
      alert(result.message || 'Login failed');
    }
  } catch (error) {
    alert('Error logging in: ' + error.message);
  }
}

// Admin Dashboard
function showAdminDashboard() {
  currentPage = 'adminDashboard';
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="dashboard">
      <div class="sidebar">
        <div class="sidebar-logo">AECBYTE</div>
        <ul class="sidebar-menu">
          <li class="sidebar-menu-item active" onclick="showAdminDashboard()">Dashboard</li>
          <li class="sidebar-menu-item" onclick="showProducts()">Products</li>
          <li class="sidebar-menu-item" onclick="showInventory()">Inventory</li>
          <li class="sidebar-menu-item" onclick="showSuppliers()">Suppliers</li>
          <li class="sidebar-menu-item" onclick="showUsers()">Users</li>
          <li class="sidebar-menu-item" onclick="showOrders()">Orders</li>
          <li class="sidebar-menu-item" onclick="showSettings()">Settings</li>
          <li class="sidebar-menu-item" onclick="handleLogout()">Logout</li>
        </ul>
      </div>
      <div class="main-content" id="mainContent">
        <div class="loading"><div class="spinner"></div></div>
      </div>
    </div>
  `;

  loadDashboardData();
}

async function loadDashboardData() {
  try {
    const analytics = await window.electronAPI.getAnalytics({});
    const shop = await window.electronAPI.getShop();

    document.getElementById('mainContent').innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Welcome back, ${currentUser.first_name}!</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(252, 128, 25, 0.1); color: var(--primary)">₹</div>
          <div class="stat-label">Total Sales</div>
          <div class="stat-value">₹${analytics.sales.total_sales.toFixed(2)}</div>
        </div>

        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(96, 178, 70, 0.1); color: var(--secondary)">📦</div>
          <div class="stat-label">Total Orders</div>
          <div class="stat-value">${analytics.sales.total_orders}</div>
        </div>

        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(226, 55, 68, 0.1); color: var(--accent)">📊</div>
          <div class="stat-label">Average Order</div>
          <div class="stat-value">₹${analytics.sales.average_order_value.toFixed(2)}</div>
        </div>

        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(252, 128, 25, 0.1); color: var(--primary)">⚠️</div>
          <div class="stat-label">Low Stock Items</div>
          <div class="stat-value">${analytics.lowStock.length}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Top Products</h2>
        </div>
        <table class="table">
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Quantity Sold</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            ${analytics.topProducts.map(p => `
              <tr>
                <td>${p.product_name}</td>
                <td>${p.total_quantity}</td>
                <td>₹${p.total_revenue.toFixed(2)}</td>
              </tr>
            `).join('') || '<tr><td colspan="3" class="text-center">No data available</td></tr>'}
          </tbody>
        </table>
      </div>

      ${analytics.lowStock.length > 0 ? `
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Low Stock Alert</h2>
          </div>
          <table class="table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Current Stock</th>
                <th>Threshold</th>
              </tr>
            </thead>
            <tbody>
              ${analytics.lowStock.map(p => `
                <tr>
                  <td>${p.name}</td>
                  <td>${p.stock_quantity} ${p.unit}</td>
                  <td>${p.low_stock_threshold} ${p.unit}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}
    `;
  } catch (error) {
    document.getElementById('mainContent').innerHTML = `
      <div class="alert alert-error">Error loading dashboard: ${error.message}</div>
    `;
  }
}

// Products Management (Continued in next file due to length...)
