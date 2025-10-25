// Settings Management
async function showSettings() {
  try {
    const shop = await window.electronAPI.getShop();
    const settings = await window.electronAPI.getSettings();
    const license = await window.electronAPI.getLicense();

    document.getElementById('mainContent').innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Settings</h1>
        <p class="page-subtitle">Manage application settings</p>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Shop Information</h2>
        </div>
        <form onsubmit="handleShopUpdate(event)">
          <div class="form-group">
            <label class="form-label">Shop Name</label>
            <input type="text" class="form-input" name="shopName" value="${shop.name}" required>
          </div>

          <button type="submit" class="btn btn-primary">Update Shop Info</button>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">License Information</h2>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div>
            <div style="font-weight: 600; margin-bottom: 4px;">Reference ID</div>
            <div style="color: var(--text-light);">${license?.reference_id || 'N/A'}</div>
          </div>
          <div>
            <div style="font-weight: 600; margin-bottom: 4px;">License Key</div>
            <div style="color: var(--text-light);">${license?.license_key || 'Not activated'}</div>
          </div>
          <div>
            <div style="font-weight: 600; margin-bottom: 4px;">Status</div>
            <div style="color: ${license?.is_verified ? 'var(--secondary)' : 'var(--accent)'}; font-weight: 600;">
              ${license?.is_verified ? 'Verified' : 'Not Verified'}
            </div>
          </div>
          <div>
            <div style="font-weight: 600; margin-bottom: 4px;">Verified At</div>
            <div style="color: var(--text-light);">
              ${license?.verified_at ? new Date(license.verified_at).toLocaleString() : 'N/A'}
            </div>
          </div>
        </div>

        ${!license?.is_verified ? `
          <div style="margin-top: 24px;">
            <button class="btn btn-primary" onclick="showActivateLicenseModal()">Activate License</button>
          </div>
        ` : ''}
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Application Settings</h2>
        </div>
        <form onsubmit="handleSettingsUpdate(event)">
          <div class="form-group">
            <label class="form-label">Receipt Header Text</label>
            <input type="text" class="form-input" name="receiptHeader"
                   value="${settings.receiptHeader || ''}"
                   placeholder="Additional text for receipt header">
          </div>

          <div class="form-group">
            <label class="form-label">Receipt Footer Text</label>
            <input type="text" class="form-input" name="receiptFooter"
                   value="${settings.receiptFooter || 'Thank you for your business!'}"
                   placeholder="Footer text for receipts">
          </div>

          <div class="form-group">
            <label class="form-label">Currency Symbol</label>
            <input type="text" class="form-input" name="currencySymbol"
                   value="${settings.currencySymbol || '₹'}" maxlength="3">
          </div>

          <button type="submit" class="btn btn-primary">Save Settings</button>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Database</h2>
        </div>
        <div style="margin-bottom: 16px;">
          <p style="color: var(--text-light);">
            Your database is stored locally on this computer. You can backup or reset the database here.
          </p>
        </div>
        <div class="flex gap-2">
          <button class="btn btn-secondary" onclick="backupDatabase()">Backup Database</button>
          <button class="btn btn-danger" onclick="resetDatabase()">Reset Database</button>
        </div>
      </div>
    `;
  } catch (error) {
    document.getElementById('mainContent').innerHTML = `
      <div class="alert alert-error">Error loading settings: ${error.message}</div>
    `;
  }
}

async function handleShopUpdate(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);

  try {
    const shop = await window.electronAPI.getShop();
    await window.electronAPI.updateShop({
      name: formData.get('shopName'),
      planId: shop.plan_id
    });

    alert('Shop information updated successfully!');
    showSettings();
  } catch (error) {
    alert('Error updating shop: ' + error.message);
  }
}

async function handleSettingsUpdate(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);

  const settings = {
    receiptHeader: formData.get('receiptHeader'),
    receiptFooter: formData.get('receiptFooter'),
    currencySymbol: formData.get('currencySymbol')
  };

  try {
    await window.electronAPI.updateSettings(settings);
    alert('Settings updated successfully!');
  } catch (error) {
    alert('Error updating settings: ' + error.message);
  }
}

function showActivateLicenseModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">Activate License</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>

      <form onsubmit="handleLicenseActivation(event)">
        <div class="form-group">
          <label class="form-label">16-Digit License Key</label>
          <input type="text" class="form-input" name="licenseKey" required
                 maxlength="16" placeholder="XXXXXXXXXXXXXXXX">
          <small style="color: var(--text-light);">
            Enter the license key provided by admin after payment verification
          </small>
        </div>

        <div class="flex gap-2">
          <button type="submit" class="btn btn-primary">Activate</button>
          <button type="button" class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleLicenseActivation(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);
  const licenseKey = formData.get('licenseKey');

  try {
    const result = await window.electronAPI.verifyLicense(licenseKey);

    if (result.verified) {
      form.closest('.modal-overlay').remove();
      alert('License activated successfully!');
      showSettings();
    } else {
      alert(result.message || 'Invalid license key');
    }
  } catch (error) {
    alert('Error activating license: ' + error.message);
  }
}

function backupDatabase() {
  alert('Backup functionality coming soon! Your database is stored at: ' +
        'AppData/Roaming/aecbyte-pos/pos.db');
}

function resetDatabase() {
  if (!confirm('WARNING: This will delete ALL data permanently. Are you sure?')) return;
  if (!confirm('This action cannot be undone. Continue?')) return;

  alert('Reset functionality requires app restart. Please close the app and delete the database file manually.');
}

// Logout function
function handleLogout() {
  if (!confirm('Are you sure you want to logout?')) return;

  currentUser = null;
  cart = [];
  showLoginScreen();
}
