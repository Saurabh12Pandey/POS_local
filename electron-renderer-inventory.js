// Inventory Management
async function showInventory() {
  try {
    const inventory = await window.electronAPI.getInventory();

    document.getElementById('mainContent').innerHTML = `
      <div class="page-header flex-between">
        <div>
          <h1 class="page-title">Inventory</h1>
          <p class="page-subtitle">Track supplier deliveries and payments</p>
        </div>
        <button class="btn btn-primary" onclick="showAddInventoryModal()">Add Delivery</button>
      </div>

      <div class="card">
        <table class="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Supplier</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Total Amount</th>
              <th>Paid</th>
              <th>Due (Udhar)</th>
              <th>Advance</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${inventory.map(i => `
              <tr>
                <td>${new Date(i.created_at).toLocaleDateString()}</td>
                <td>${i.supplier_name}</td>
                <td>${i.product_name}</td>
                <td>${i.quantity} ${i.unit}</td>
                <td>₹${i.total_amount.toFixed(2)}</td>
                <td>₹${i.paid_amount.toFixed(2)}</td>
                <td>₹${i.due_amount.toFixed(2)}</td>
                <td>₹${i.advance_amount.toFixed(2)}</td>
                <td>
                  <button class="btn btn-secondary" style="padding: 6px 12px; margin-right: 8px;" onclick='editInventoryEntry(${JSON.stringify(i)})'>Edit</button>
                  <button class="btn btn-danger" style="padding: 6px 12px;" onclick="deleteInventoryEntry(${i.id})">Delete</button>
                </td>
              </tr>
            `).join('') || '<tr><td colspan="9" class="text-center">No inventory entries found</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    document.getElementById('mainContent').innerHTML = `
      <div class="alert alert-error">Error loading inventory: ${error.message}</div>
    `;
  }
}

async function showAddInventoryModal() {
  showInventoryModal(null);
}

function editInventoryEntry(entry) {
  showInventoryModal(entry);
}

async function showInventoryModal(entry = null) {
  const isEdit = entry !== null;
  const suppliers = await window.electronAPI.getSuppliers(false);

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">${isEdit ? 'Edit' : 'Add'} Inventory Entry</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>

      <form onsubmit="handleInventorySubmit(event, ${isEdit ? entry.id : null})">
        <div class="form-group">
          <label class="form-label">Supplier</label>
          <select class="form-select" name="supplierId" required>
            <option value="">Select Supplier</option>
            ${suppliers.map(s => `
              <option value="${s.id}" ${entry?.supplier_id === s.id ? 'selected' : ''}>${s.name}</option>
            `).join('')}
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Product Name</label>
          <input type="text" class="form-input" name="productName" value="${entry?.product_name || ''}" required
                 placeholder="e.g., Milk, Rice, etc.">
        </div>

        <div class="form-group">
          <label class="form-label">Quantity</label>
          <input type="number" step="0.01" class="form-input" name="quantity" value="${entry?.quantity || ''}" required>
        </div>

        <div class="form-group">
          <label class="form-label">Unit</label>
          <select class="form-select" name="unit" required>
            <option value="kg" ${entry?.unit === 'kg' ? 'selected' : ''}>Kilogram (kg)</option>
            <option value="g" ${entry?.unit === 'g' ? 'selected' : ''}>Gram (g)</option>
            <option value="l" ${entry?.unit === 'l' ? 'selected' : ''}>Liter (l)</option>
            <option value="ml" ${entry?.unit === 'ml' ? 'selected' : ''}>Milliliter (ml)</option>
            <option value="piece" ${entry?.unit === 'piece' ? 'selected' : ''}>Piece</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Total Amount (₹)</label>
          <input type="number" step="0.01" class="form-input" name="totalAmount" value="${entry?.total_amount || ''}" required>
        </div>

        <div class="form-group">
          <label class="form-label">Paid Amount (₹)</label>
          <input type="number" step="0.01" class="form-input" name="paidAmount" value="${entry?.paid_amount || 0}">
        </div>

        <div class="form-group">
          <label class="form-label">Due Amount / Udhar (₹)</label>
          <input type="number" step="0.01" class="form-input" name="dueAmount" value="${entry?.due_amount || 0}">
        </div>

        <div class="form-group">
          <label class="form-label">Advance Amount (₹)</label>
          <input type="number" step="0.01" class="form-input" name="advanceAmount" value="${entry?.advance_amount || 0}">
        </div>

        <div class="form-group">
          <label class="form-label">Notes</label>
          <textarea class="form-textarea" name="notes">${entry?.notes || ''}</textarea>
        </div>

        <div class="flex gap-2">
          <button type="submit" class="btn btn-primary">Save</button>
          <button type="button" class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleInventorySubmit(event, entryId) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);

  const entryData = {
    supplierId: parseInt(formData.get('supplierId')),
    productName: formData.get('productName'),
    quantity: parseFloat(formData.get('quantity')),
    unit: formData.get('unit'),
    totalAmount: parseFloat(formData.get('totalAmount')),
    paidAmount: parseFloat(formData.get('paidAmount')),
    dueAmount: parseFloat(formData.get('dueAmount')),
    advanceAmount: parseFloat(formData.get('advanceAmount')),
    notes: formData.get('notes'),
    createdBy: currentUser.id
  };

  try {
    if (entryId) {
      await window.electronAPI.updateInventoryEntry(entryId, entryData);
    } else {
      await window.electronAPI.createInventoryEntry(entryData);
    }

    form.closest('.modal-overlay').remove();
    showInventory();
  } catch (error) {
    alert('Error saving inventory entry: ' + error.message);
  }
}

async function deleteInventoryEntry(entryId) {
  if (!confirm('Are you sure you want to delete this inventory entry?')) return;

  try {
    await window.electronAPI.deleteInventoryEntry(entryId);
    showInventory();
  } catch (error) {
    alert('Error deleting inventory entry: ' + error.message);
  }
}
