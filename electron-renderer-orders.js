// Orders Management (Admin)
async function showOrders() {
  try {
    const orders = await window.electronAPI.getOrders({});

    document.getElementById('mainContent').innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Orders</h1>
        <p class="page-subtitle">View and manage all orders</p>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">All Orders</h2>
          <div class="flex gap-2">
            <button class="btn btn-secondary" onclick="showOrderFilters()">Filter</button>
            <button class="btn btn-secondary" onclick="exportOrders()">Export</button>
          </div>
        </div>

        <table class="table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Date & Time</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Staff</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map(o => `
              <tr>
                <td>${o.order_number}</td>
                <td>${new Date(o.created_at).toLocaleString()}</td>
                <td>${o.customer_name || 'Walk-in'}${o.customer_phone ? '<br><small>' + o.customer_phone + '</small>' : ''}</td>
                <td>${getOrderItemCount(o)}</td>
                <td>₹${o.total_amount.toFixed(2)}</td>
                <td>${o.payment_method.toUpperCase()}</td>
                <td>${o.first_name} ${o.last_name}</td>
                <td>
                  <button class="btn btn-secondary" style="padding: 6px 12px;" onclick="viewOrderDetails(${o.id})">View</button>
                </td>
              </tr>
            `).join('') || '<tr><td colspan="8" class="text-center">No orders found</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    document.getElementById('mainContent').innerHTML = `
      <div class="alert alert-error">Error loading orders: ${error.message}</div>
    `;
  }
}

function getOrderItemCount(order) {
  // This is a placeholder - in real implementation, we'd fetch order items
  return '-';
}

async function viewOrderDetails(orderId) {
  try {
    const order = await window.electronAPI.getOrder(orderId);

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal" style="max-width: 700px;">
        <div class="modal-header">
          <h2 class="modal-title">Order Details - ${order.order_number}</h2>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
        </div>

        <div style="margin-bottom: 24px;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px;">
            <div>
              <div style="font-weight: 600; margin-bottom: 4px;">Date & Time</div>
              <div style="color: var(--text-light);">${new Date(order.created_at).toLocaleString()}</div>
            </div>
            <div>
              <div style="font-weight: 600; margin-bottom: 4px;">Payment Method</div>
              <div style="color: var(--text-light);">${order.payment_method.toUpperCase()}</div>
            </div>
            <div>
              <div style="font-weight: 600; margin-bottom: 4px;">Customer Name</div>
              <div style="color: var(--text-light);">${order.customer_name || 'Walk-in'}</div>
            </div>
            <div>
              <div style="font-weight: 600; margin-bottom: 4px;">Customer Phone</div>
              <div style="color: var(--text-light);">${order.customer_phone || 'N/A'}</div>
            </div>
            <div>
              <div style="font-weight: 600; margin-bottom: 4px;">Staff</div>
              <div style="color: var(--text-light);">${order.first_name} ${order.last_name}</div>
            </div>
            <div>
              <div style="font-weight: 600; margin-bottom: 4px;">Status</div>
              <div style="color: var(--text-light);">${order.status}</div>
            </div>
          </div>
        </div>

        <div style="margin-bottom: 24px;">
          <h3 style="font-size: 18px; font-weight: 600; margin-bottom: 12px;">Order Items</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${item.product_name}</td>
                  <td>${item.quantity} ${item.unit}</td>
                  <td>₹${item.unit_price.toFixed(2)}</td>
                  <td>₹${item.total_price.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div style="border-top: 2px solid var(--border); padding-top: 16px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="font-weight: 600;">Subtotal:</span>
            <span>₹${order.subtotal.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="font-weight: 600;">GST:</span>
            <span>₹${order.gst_amount.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 18px; font-weight: bold; color: var(--primary);">
            <span>Total:</span>
            <span>₹${order.total_amount.toFixed(2)}</span>
          </div>
        </div>

        <div class="flex gap-2 mt-4">
          <button class="btn btn-primary" onclick="reprintOrderReceipt('${order.order_number}', ${order.id})">
            Print Receipt
          </button>
          <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Close</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  } catch (error) {
    alert('Error loading order details: ' + error.message);
  }
}

async function reprintOrderReceipt(orderNumber, orderId) {
  try {
    const order = await window.electronAPI.getOrder(orderId);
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
          <div>Date: ${new Date(order.created_at).toLocaleString()}</div>
          ${order.customer_name ? `<div>Customer: ${order.customer_name}</div>` : ''}
          ${order.customer_phone ? `<div>Phone: ${order.customer_phone}</div>` : ''}
          <div>Payment: ${order.payment_method.toUpperCase()}</div>
        </div>

        <div class="items">
          ${order.items.map(item => `
            <div class="item">
              <div>${item.product_name} (${item.quantity} ${item.unit})</div>
              <div>₹${item.total_price.toFixed(2)}</div>
            </div>
          `).join('')}
        </div>

        <div class="footer">
          <div class="total">TOTAL: ₹${order.total_amount.toFixed(2)}</div>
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
  } catch (error) {
    alert('Error printing receipt: ' + error.message);
  }
}

function showOrderFilters() {
  alert('Order filters coming soon!');
}

function exportOrders() {
  alert('Export functionality coming soon!');
}
