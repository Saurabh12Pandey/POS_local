// Suppliers Management
async function showSuppliers() {
  try {
    const suppliers = await window.electronAPI.getSuppliers(false);

    document.getElementById('mainContent').innerHTML = `
      <div class="page-header flex-between">
        <div>
          <h1 class="page-title">Suppliers</h1>
          <p class="page-subtitle">Manage supplier information and delivery history</p>
        </div>
        <button class="btn btn-primary" onclick="showAddSupplierModal()">Add Supplier</button>
      </div>

      <div class="card">
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Total Paid</th>
              <th>Total Due (Udhar)</th>
              <th>Advance</th>
              <th>Show to Counter</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${suppliers.map(s => `
              <tr>
                <td>${s.name}</td>
                <td>${s.phone || 'N/A'}</td>
                <td>₹${s.total_paid.toFixed(2)}</td>
                <td>₹${s.total_due.toFixed(2)}</td>
                <td>₹${s.total_advance.toFixed(2)}</td>
                <td>${s.show_to_counter ? 'Yes' : 'No'}</td>
                <td>
                  <button class="btn btn-secondary" style="padding: 6px 12px; margin-right: 8px;" onclick="viewSupplierHistory(${s.id}, '${s.name}')">History</button>
                  <button class="btn btn-secondary" style="padding: 6px 12px; margin-right: 8px;" onclick='editSupplier(${JSON.stringify(s)})'>Edit</button>
                  <button class="btn btn-danger" style="padding: 6px 12px;" onclick="deleteSupplier(${s.id})">Delete</button>
                </td>
              </tr>
            `).join('') || '<tr><td colspan="7" class="text-center">No suppliers found</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    document.getElementById('mainContent').innerHTML = `
      <div class="alert alert-error">Error loading suppliers: ${error.message}</div>
    `;
  }
}

function showAddSupplierModal() {
  showSupplierModal(null);
}

function editSupplier(supplier) {
  showSupplierModal(supplier);
}

function showSupplierModal(supplier = null) {
  const isEdit = supplier !== null;

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">${isEdit ? 'Edit' : 'Add'} Supplier</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>

      <form onsubmit="handleSupplierSubmit(event, ${isEdit ? supplier.id : null})">
        <div class="form-group">
          <label class="form-label">Supplier Name</label>
          <input type="text" class="form-input" name="name" value="${supplier?.name || ''}" required>
        </div>

        <div class="form-group">
          <label class="form-label">Phone Number</label>
          <input type="tel" class="form-input" name="phone" value="${supplier?.phone || ''}">
        </div>

        <div class="form-group">
          <label class="form-label">Address</label>
          <textarea class="form-textarea" name="address">${supplier?.address || ''}</textarea>
        </div>

        <div class="form-group">
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <input type="checkbox" class="form-checkbox" name="showToCounter" ${supplier?.show_to_counter ? 'checked' : ''}>
            <span>Show this supplier to counter users</span>
          </label>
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

async function handleSupplierSubmit(event, supplierId) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);

  const supplierData = {
    name: formData.get('name'),
    phone: formData.get('phone'),
    address: formData.get('address'),
    showToCounter: formData.get('showToCounter') === 'on'
  };

  try {
    if (supplierId) {
      await window.electronAPI.updateSupplier(supplierId, supplierData);
    } else {
      await window.electronAPI.createSupplier(supplierData);
    }

    form.closest('.modal-overlay').remove();
    showSuppliers();
  } catch (error) {
    alert('Error saving supplier: ' + error.message);
  }
}

async function deleteSupplier(supplierId) {
  if (!confirm('Are you sure you want to delete this supplier? All related inventory entries will also be deleted.')) return;

  try {
    await window.electronAPI.deleteSupplier(supplierId);
    showSuppliers();
  } catch (error) {
    alert('Error deleting supplier: ' + error.message);
  }
}

async function viewSupplierHistory(supplierId, supplierName) {
  try {
    const history = await window.electronAPI.getSupplierHistory(supplierId);

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal" style="max-width: 800px;">
        <div class="modal-header">
          <h2 class="modal-title">Delivery History: ${supplierName}</h2>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
        </div>

        <table class="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Due</th>
              <th>Advance</th>
            </tr>
          </thead>
          <tbody>
            ${history.map(h => `
              <tr>
                <td>${new Date(h.created_at).toLocaleDateString()}</td>
                <td>${h.product_name}</td>
                <td>${h.quantity} ${h.unit}</td>
                <td>₹${h.total_amount.toFixed(2)}</td>
                <td>₹${h.paid_amount.toFixed(2)}</td>
                <td>₹${h.due_amount.toFixed(2)}</td>
                <td>₹${h.advance_amount.toFixed(2)}</td>
              </tr>
            `).join('') || '<tr><td colspan="7" class="text-center">No history found</td></tr>'}
          </tbody>
        </table>

        <div class="mt-4">
          <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Close</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  } catch (error) {
    alert('Error loading supplier history: ' + error.message);
  }
}
