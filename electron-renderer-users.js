// Users Management
async function showUsers() {
  try {
    const users = await window.electronAPI.getUsers();

    document.getElementById('mainContent').innerHTML = `
      <div class="page-header flex-between">
        <div>
          <h1 class="page-title">Users</h1>
          <p class="page-subtitle">Manage counter users and permissions</p>
        </div>
        <button class="btn btn-primary" onclick="showAddUserModal()">Add User</button>
      </div>

      <div class="card">
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${users.map(u => `
              <tr>
                <td>${u.first_name} ${u.last_name}</td>
                <td>${u.email || 'N/A'}</td>
                <td>${u.phone || 'N/A'}</td>
                <td>${u.role}</td>
                <td>${u.is_active ? 'Active' : 'Inactive'}</td>
                <td>${new Date(u.created_at).toLocaleDateString()}</td>
                <td>
                  ${u.role !== 'admin' ? `
                    <button class="btn btn-secondary" style="padding: 6px 12px; margin-right: 8px;" onclick='editUser(${JSON.stringify(u)})'>Edit</button>
                    <button class="btn btn-danger" style="padding: 6px 12px;" onclick="deleteUser(${u.id})">Delete</button>
                  ` : '<span style="color: var(--text-light)">Admin</span>'}
                </td>
              </tr>
            `).join('') || '<tr><td colspan="7" class="text-center">No users found</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    document.getElementById('mainContent').innerHTML = `
      <div class="alert alert-error">Error loading users: ${error.message}</div>
    `;
  }
}

function showAddUserModal() {
  showUserModal(null);
}

function editUser(user) {
  showUserModal(user);
}

function showUserModal(user = null) {
  const isEdit = user !== null;

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">${isEdit ? 'Edit' : 'Add'} User</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>

      <form onsubmit="handleUserSubmit(event, ${isEdit ? user.id : null})">
        <div class="form-group">
          <label class="form-label">First Name</label>
          <input type="text" class="form-input" name="firstName" value="${user?.first_name || ''}" required>
        </div>

        <div class="form-group">
          <label class="form-label">Last Name</label>
          <input type="text" class="form-input" name="lastName" value="${user?.last_name || ''}" required>
        </div>

        <div class="form-group">
          <label class="form-label">Email</label>
          <input type="email" class="form-input" name="email" value="${user?.email || ''}">
        </div>

        <div class="form-group">
          <label class="form-label">Phone Number</label>
          <input type="tel" class="form-input" name="phone" value="${user?.phone || ''}">
        </div>

        ${!isEdit ? `
          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" class="form-input" name="password" required minlength="6">
          </div>
        ` : ''}

        <div class="form-group">
          <label class="form-label">Role</label>
          <select class="form-select" name="role" required>
            <option value="counter" ${user?.role === 'counter' ? 'selected' : ''}>Counter User</option>
            <option value="admin" ${user?.role === 'admin' ? 'selected' : ''}>Admin</option>
          </select>
        </div>

        <div class="form-group">
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <input type="checkbox" class="form-checkbox" name="isActive" ${user?.is_active || !isEdit ? 'checked' : ''}>
            <span>Active</span>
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

async function handleUserSubmit(event, userId) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);

  const userData = {
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    role: formData.get('role'),
    isActive: formData.get('isActive') === 'on' ? 1 : 0
  };

  if (!userId) {
    userData.password = formData.get('password');
  }

  try {
    if (userId) {
      await window.electronAPI.updateUser(userId, userData);
    } else {
      await window.electronAPI.createUser(userData);
    }

    form.closest('.modal-overlay').remove();
    showUsers();
  } catch (error) {
    alert('Error saving user: ' + error.message);
  }
}

async function deleteUser(userId) {
  if (!confirm('Are you sure you want to delete this user?')) return;

  try {
    await window.electronAPI.deleteUser(userId);
    showUsers();
  } catch (error) {
    alert('Error deleting user: ' + error.message);
  }
}
