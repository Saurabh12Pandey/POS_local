// Counter POS System
let cart = [];

function showCounterPOS() {
  currentPage = 'counterPOS';
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="dashboard">
      <div class="sidebar">
        <div class="sidebar-logo">AECBYTE</div>
        <div style="padding: 16px; background: var(--bg-secondary); border-radius: 8px; margin-bottom: 20px;">
          <div style="font-weight: 600; margin-bottom: 4px;">${currentUser.first_name} ${currentUser.last_name}</div>
          <div style="font-size: 14px; color: var(--text-light);">Counter User</div>
        </div>
        <ul class="sidebar-menu">
          <li class="sidebar-menu-item active" onclick="showCounterPOS()">POS</li>
          <li class="sidebar-menu-item" onclick="showCounterOrders()">Orders</li>
          <li class="sidebar-menu-item" onclick="handleLogout()">Logout</li>
        </ul>
      </div>
      <div class="main-content" id="mainContent" style="padding: 0;">
        <div class="loading"><div class="spinner"></div></div>
      </div>
    </div>
  `;

  loadPOSScreen();
}

async function loadPOSScreen() {
  try {
    const products = await window.electronAPI.getProducts();

    document.getElementById('mainContent').innerHTML = `
      <div class="pos-screen" style="padding: 24px; gap: 24px;">
        <div class="pos-products">
          <input type="text" class="product-search" id="productSearch"
                 placeholder="Search products..." onkeyup="searchProducts()">

          <div class="products-grid" id="productsGrid">
            ${products.map(p => `
              <div class="product-item" onclick='addToCart(${JSON.stringify(p)})'>
                <div class="product-name">${p.name}</div>
                <div class="product-price">₹${p.price}/${p.unit}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="pos-cart">
          <h2 style="margin-bottom: 20px; font-size: 24px; font-weight: bold;">Current Order</h2>

          <div class="cart-items" id="cartItems">
            ${renderCartItems()}
          </div>

          <div class="cart-total">
            <div class="cart-total-row">
              <span class="cart-total-label">Subtotal:</span>
              <span id="subtotal">₹0.00</span>
            </div>
            <div class="cart-total-row">
              <span class="cart-total-label">GST:</span>
              <span id="gstAmount">₹0.00</span>
            </div>
            <div class="cart-total-row">
              <span class="cart-total-label">Total:</span>
              <span class="cart-total-value" id="totalAmount">₹0.00</span>
            </div>
          </div>

          <div class="flex gap-2" style="flex-direction: column;">
            <button class="btn btn-success" onclick="showCheckoutModal()" ${cart.length === 0 ? 'disabled' : ''}>
              Complete Order
            </button>
            <button class="btn btn-danger" onclick="clearCart()">Clear Cart</button>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    document.getElementById('mainContent').innerHTML = `
      <div class="alert alert-error" style="margin: 24px;">Error loading POS: ${error.message}</div>
    `;
  }
}

async function searchProducts() {
  const query = document.getElementById('productSearch').value;

  if (query.length < 2) {
    const products = await window.electronAPI.getProducts();
    renderProducts(products);
    return;
  }

  const products = await window.electronAPI.searchProducts(query);
  renderProducts(products);
}

function renderProducts(products) {
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = products.map(p => `
    <div class="product-item" onclick='addToCart(${JSON.stringify(p)})'>
      <div class="product-name">${p.name}</div>
      <div class="product-price">₹${p.price}/${p.unit}</div>
    </div>
  `).join('') || '<div style="text-align: center; padding: 20px; color: var(--text-light);">No products found</div>';
}

function addToCart(product) {
  const existingItem = cart.find(item => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      unit: product.unit,
      gstRate: product.gst_rate,
      quantity: 1
    });
  }

  updateCart();
}

function updateCartItemQuantity(productId, quantity) {
  const item = cart.find(i => i.id === productId);
  if (item) {
    item.quantity = parseFloat(quantity);
    if (item.quantity <= 0) {
      removeFromCart(productId);
    } else {
      updateCart();
    }
  }
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCart();
}

function clearCart() {
  if (cart.length === 0) return;
  if (!confirm('Clear all items from cart?')) return;
  cart = [];
  updateCart();
}

function updateCart() {
  document.getElementById('cartItems').innerHTML = renderCartItems();

  const { subtotal, gstAmount, total } = calculateTotals();

  document.getElementById('subtotal').textContent = `₹${subtotal.toFixed(2)}`;
  document.getElementById('gstAmount').textContent = `₹${gstAmount.toFixed(2)}`;
  document.getElementById('totalAmount').textContent = `₹${total.toFixed(2)}`;

  // Update complete order button state
  const completeBtn = document.querySelector('.btn-success');
  if (completeBtn) {
    completeBtn.disabled = cart.length === 0;
  }
}

function renderCartItems() {
  if (cart.length === 0) {
    return '<div style="text-align: center; padding: 40px; color: var(--text-light);">Cart is empty</div>';
  }

  return cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₹${item.price} × ${item.quantity} ${item.unit}</div>
      </div>
      <div class="cart-item-quantity">
        <button class="quantity-btn" onclick="updateCartItemQuantity(${item.id}, ${item.quantity - 1})">-</button>
        <input type="number" class="quantity-input" value="${item.quantity}" step="0.01"
               onchange="updateCartItemQuantity(${item.id}, this.value)">
        <button class="quantity-btn" onclick="updateCartItemQuantity(${item.id}, ${item.quantity + 1})">+</button>
        <button class="quantity-btn" onclick="removeFromCart(${item.id})" style="background: var(--accent); color: white;">×</button>
      </div>
    </div>
  `).join('');
}

function calculateTotals() {
  let subtotal = 0;
  let gstAmount = 0;

  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;
    gstAmount += (itemTotal * item.gstRate) / 100;
  });

  const total = subtotal + gstAmount;

  return { subtotal, gstAmount, total };
}

function showCheckoutModal() {
  if (cart.length === 0) return;

  const { total } = calculateTotals();

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">Complete Order</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>

      <div style="margin-bottom: 20px;">
        <div style="font-size: 18px; font-weight: 600; margin-bottom: 8px;">Total Amount</div>
        <div style="font-size: 32px; font-weight: bold; color: var(--primary);">₹${total.toFixed(2)}</div>
      </div>

      <form onsubmit="handleCheckout(event)">
        <div class="form-group">
          <label class="form-label">Customer Name (Optional)</label>
          <input type="text" class="form-input" name="customerName">
        </div>

        <div class="form-group">
          <label class="form-label">Customer Phone (Optional)</label>
          <input type="tel" class="form-input" name="customerPhone">
        </div>

        <div class="form-group">
          <label class="form-label">Payment Method</label>
          <select class="form-select" name="paymentMethod">
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="upi">UPI</option>
          </select>
        </div>

        <div class="flex gap-2">
          <button type="submit" class="btn btn-success">Complete & Print</button>
          <button type="button" class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleCheckout(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);

  const { subtotal, gstAmount, total } = calculateTotals();

  const orderData = {
    customerName: formData.get('customerName'),
    customerPhone: formData.get('customerPhone'),
    paymentMethod: formData.get('paymentMethod'),
    subtotal,
    gstAmount,
    totalAmount: total,
    items: cart.map(item => ({
      productId: item.id,
      productName: item.name,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.price,
      gstRate: item.gstRate,
      totalPrice: item.price * item.quantity
    })),
    createdBy: currentUser.id
  };

  try {
    const result = await window.electronAPI.createOrder(orderData);

    if (result.success) {
      // Print receipt
      await printReceipt(result.orderNumber, orderData);

      // Clear cart
      cart = [];

      // Close modal
      form.closest('.modal-overlay').remove();

      // Reload POS
      loadPOSScreen();

      alert('Order completed successfully!');
    }
  } catch (error) {
    alert('Error completing order: ' + error.message);
  }
}

async function printReceipt(orderNumber, orderData) {
  const shop = await window.electronAPI.getShop();

  const receiptWindow = window.open('', '_blank', 'width=302,height=600');

  receiptWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Receipt - ${orderNumber}</title>
      <style>
        body {
          width: 302px;
          font-family: 'Courier New', monospace;
          font-size: 12px;
          margin: 0;
          padding: 10px;
          color: black;
          background: white;
        }
        .header {
          text-align: center;
          margin-bottom: 10px;
          border-bottom: 1px dashed black;
          padding-bottom: 10px;
        }
        .shop-name {
          font-size: 16px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        .order-info {
          margin-bottom: 10px;
        }
        .items {
          margin-bottom: 10px;
        }
        .item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 5px;
        }
        .footer {
          border-top: 2px solid black;
          padding-top: 10px;
          margin-top: 10px;
        }
        .total {
          font-size: 14px;
          font-weight: bold;
          text-align: right;
        }
        .note {
          text-align: center;
          margin-top: 15px;
          font-size: 10px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="shop-name">${shop.name}</div>
        <div>AECBYTE POS System</div>
      </div>

      <div class="order-info">
        <div>Order: ${orderNumber}</div>
        <div>Date: ${new Date().toLocaleString()}</div>
        ${orderData.customerName ? `<div>Customer: ${orderData.customerName}</div>` : ''}
        ${orderData.customerPhone ? `<div>Phone: ${orderData.customerPhone}</div>` : ''}
        <div>Payment: ${orderData.paymentMethod.toUpperCase()}</div>
      </div>

      <div class="items">
        ${orderData.items.map(item => `
          <div class="item">
            <div>${item.productName} (${item.quantity} ${item.unit})</div>
            <div>₹${item.totalPrice.toFixed(2)}</div>
          </div>
        `).join('')}
      </div>

      <div class="footer">
        <div class="total">TOTAL: ₹${orderData.totalAmount.toFixed(2)}</div>
      </div>

      <div class="note">
        Prices are inclusive of GST<br>
        Thank you for your business!
      </div>
    </body>
    </html>
  `);

  receiptWindow.document.close();

  setTimeout(() => {
    receiptWindow.print();
  }, 250);
}

async function showCounterOrders() {
  try {
    const orders = await window.electronAPI.getOrders({ limit: 50 });

    document.getElementById('mainContent').innerHTML = `
      <div style="padding: 32px;">
        <div class="page-header">
          <h1 class="page-title">Recent Orders</h1>
          <p class="page-subtitle">View order history</p>
        </div>

        <div class="card">
          <table class="table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${orders.map(o => `
                <tr>
                  <td>${o.order_number}</td>
                  <td>${new Date(o.created_at).toLocaleString()}</td>
                  <td>${o.customer_name || 'Walk-in'}</td>
                  <td>₹${o.total_amount.toFixed(2)}</td>
                  <td>${o.payment_method}</td>
                  <td>
                    <button class="btn btn-secondary" style="padding: 6px 12px;" onclick="reprintReceipt('${o.order_number}', ${o.id})">
                      Reprint
                    </button>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="6" class="text-center">No orders found</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } catch (error) {
    document.getElementById('mainContent').innerHTML = `
      <div class="alert alert-error" style="margin: 24px;">Error loading orders: ${error.message}</div>
    `;
  }
}

async function reprintReceipt(orderNumber, orderId) {
  try {
    const order = await window.electronAPI.getOrder(orderId);

    const orderData = {
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      paymentMethod: order.payment_method,
      totalAmount: order.total_amount,
      items: order.items
    };

    await printReceipt(orderNumber, orderData);
  } catch (error) {
    alert('Error reprinting receipt: ' + error.message);
  }
}
