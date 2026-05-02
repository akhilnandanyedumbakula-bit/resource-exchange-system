import api from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Check authentication
  const token = localStorage.getItem('auth_token');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  let currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUserId = currentUser.id || currentUser._id;
  const userRole = currentUser.role || 'user';
  let currentConversationUserId = null;

  // Initialize Lucide icons
  lucide.createIcons();

  // ===== DOM Elements =====
  const navItems = document.querySelectorAll('.nav-item:not(.logout)');
  const views = document.querySelectorAll('.view');
  const logoutBtn = document.getElementById('logout-btn');
  const searchInput = document.getElementById('search-input');

  // Dashboard Elements
  const userNameEl = document.getElementById('user-name');
  const userEmailEl = document.getElementById('user-email');
  const userRoleBadge = document.getElementById('user-role-badge');
  const userAvatarEl = document.getElementById('user-avatar');
  const statListings = document.getElementById('stat-listings');
  const statRating = document.getElementById('stat-rating');
  const statMessages = document.getElementById('stat-messages');
  const recentListingsEl = document.getElementById('recent-listings');
  const viewAllListingsBtn = document.getElementById('view-all-listings');

  // Nav Items
  const navWorker = document.getElementById('nav-worker');
  const navAdmin = document.getElementById('nav-admin');

  // ===== Initialization =====
  setupRoleUI();
  updateUserInfo();
  loadDashboard();

  // ===== Functions =====
  function setupRoleUI() {
    if (userRole === 'worker') {
      navWorker.classList.remove('hidden');
      userRoleBadge.textContent = 'Worker';
      userRoleBadge.className = 'role-badge worker';
    } else if (userRole === 'admin') {
      navAdmin.classList.remove('hidden');
      userRoleBadge.textContent = 'Admin';
      userRoleBadge.className = 'role-badge admin';
    } else {
      userRoleBadge.textContent = 'Neighbor';
      userRoleBadge.className = 'role-badge';
    }
  }

  function updateUserInfo() {
    userNameEl.textContent = currentUser.full_name || 'User';
    userEmailEl.textContent = currentUser.email || 'user@example.com';
    userAvatarEl.textContent = getInitials(currentUser.full_name);
  }

  function getInitials(name) {
    return name
      ?.split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase() || '👤';
  }

  function switchView(viewName) {
    navItems.forEach(item => item.classList.remove('active'));
    views.forEach(view => view.classList.remove('active'));

    const activeNav = document.querySelector(`[data-view="${viewName}"]`);
    if (activeNav) activeNav.classList.add('active');
    
    const activeView = document.getElementById(`${viewName}-view`);
    if (activeView) activeView.classList.add('active');

    if (viewName === 'messages') {
      // loadInbox();
    } else if (viewName === 'profile') {
      // loadProfile();
    }
  }

  async function loadDashboard() {
    try {
      const listings = await api.getListings('');
      statListings.textContent = listings.length;
      statRating.textContent = currentUser.rating || '5.0';
      
      const recentListings = listings.slice(0, 4);
      displayListings(recentListings, recentListingsEl);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    }
  }

  function displayListings(listings, container) {
    if (!listings || listings.length === 0) {
      container.innerHTML = '<p class="placeholder">No listings found</p>';
      return;
    }

    container.innerHTML = listings
      .map(listing => `
        <div class="listing-card">
          <div class="listing-image">
            ${listing.image_url ? `<img src="${listing.image_url}" alt="${listing.title}">` : '📦'}
          </div>
          <div class="listing-content">
            <div class="listing-title">${listing.title}</div>
            <div class="listing-desc">${listing.description}</div>
            <div class="listing-meta">
              <span class="listing-category">${listing.category}</span>
              <div class="listing-user">
                <div class="listing-avatar">${listing.username ? listing.username[0].toUpperCase() : '👤'}</div>
              </div>
            </div>
          </div>
        </div>
      `)
      .join('');

    lucide.createIcons();
  }

  // ===== Event Listeners =====
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      switchView(item.dataset.view);
    });
  });

  logoutBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    await api.logout();
  });

  if (viewAllListingsBtn) {
    viewAllListingsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      switchView('listings');
    });
  }
});
