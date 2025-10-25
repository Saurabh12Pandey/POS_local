// Products Management
async function showProducts() {
  try {
    const products = await window.electronAPI.getProducts();

    document.getElementById('mainContent').innerHTML = `
      <div class="page-header flex-between">
        <div>
          <h1 class="page-title">Products</h1>
          <p class="page-subtitle">Manage your product catalog</p>
        </div>
        <button class="btn btn-primary" onclick="showAddProductModal()">Add Product</button>
      </div>

      <div class="card">
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
              <th>Unit</th>
              <th>GST Rate</th>
              <th>Stock</th>
              <th>Category</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${products.map(p => `
              <tr>
                <td>${p.name}</td>
                <td>₹${p.price}</td>
                <td>${p.unit}</td>
                <td>${p.gst_rate}%</td>
                <td>${p.stock_quantity}</td>
                <td>${p.category || 'N/A'}</td>
                <td>
                  <button class="btn btn-secondary" style="padding: 6px 12px; margin-right: 8px;" onclick='editProduct(${JSON.stringify(p)})'>Edit</button>
                  <button class="btn btn-danger" style="padding: 6px 12px;" onclick="deleteProduct(${p.id})">Delete</button>
                </td>
              </tr>
            `).join('') || '<tr><td colspan="7" class="text-center">No products found</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    document.getElementById('mainContent').innerHTML = `
      <div class="alert alert-error">Error loading products: ${error.message}</div>
    `;
  }
}

function showAddProductModal() {
  showProductModal(null);
}

function editProduct(product) {
  showProductModal(product);
}

function showProductModal(product = null) {
  const isEdit = product !== null;

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">${isEdit ? 'Edit' : 'Add'} Product</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>

      <form onsubmit="handleProductSubmit(event, ${isEdit ? product.id : null})">
        <div class="form-group">
          <label class="form-label">Product Name</label>
          <input type="text" class="form-input" name="name" value="${product?.name || ''}" required>
        </div>

        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea class="form-textarea" name="description">${product?.description || ''}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Price (₹)</label>
          <input type="number" step="0.01" class="form-input" name="price" value="${product?.price || ''}" required>
        </div>

        <div class="form-group">
          <label class="form-label">Unit</label>
          <select class="form-select" name="unit">
            <option value="piece" ${product?.unit === 'piece' ? 'selected' : ''}>Piece</option>
            <option value="kg" ${product?.unit === 'kg' ? 'selected' : ''}>Kilogram (kg)</option>
            <option value="g" ${product?.unit === 'g' ? 'selected' : ''}>Gram (g)</option>
            <option value="l" ${product?.unit === 'l' ? 'selected' : ''}>Liter (l)</option>
            <option value="ml" ${product?.unit === 'ml' ? 'selected' : ''}>Milliliter (ml)</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">GST Rate (%)</label>
          <input type="number" step="0.01" class="form-input" name="gstRate" value="${product?.gst_rate || 0}">
        </div>

        <div class="form-group">
          <label class="form-label">Category</label>
          <input type="text" class="form-input" name="category" value="${product?.category || ''}">
        </div>

        <div class="form-group">
          <label class="form-label">Stock Quantity</label>
          <input type="number" step="0.01" class="form-input" name="stockQuantity" value="${product?.stock_quantity || 0}">
        </div>

        <div class="form-group">
          <label class="form-label">Low Stock Threshold</label>
          <input type="number" step="0.01" class="form-input" name="lowStockThreshold" value="${product?.low_stock_threshold || 0}">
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

async function handleProductSubmit(event, productId) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);

  const productData = {
    name: formData.get('name'),
    description: formData.get('description'),
    price: parseFloat(formData.get('price')),
    unit: formData.get('unit'),
    gstRate: parseFloat(formData.get('gstRate')),
    category: formData.get('category'),
    stockQuantity: parseFloat(formData.get('stockQuantity')),
    lowStockThreshold: parseFloat(formData.get('lowStockThreshold')),
    photo: null
  };

  try {
    if (productId) {
      await window.electronAPI.updateProduct(productId, productData);
    } else {
      await window.electronAPI.createProduct(productData);
    }

    form.closest('.modal-overlay').remove();
    showProducts();
  } catch (error) {
    alert('Error saving product: ' + error.message);
  }
}

async function deleteProduct(productId) {
  if (!confirm('Are you sure you want to delete this product?')) return;

  try {
    await window.electronAPI.deleteProduct(productId);
    showProducts();
  } catch (error) {
    alert('Error deleting product: ' + error.message);
  }
}
