const API_BASE_URL = 'http://localhost:5000/api';

class API {
  constructor() {
    this.token = localStorage.getItem('auth_token');
    this.user = JSON.parse(localStorage.getItem('user'));
    this.isPrototypeMode = false;
    this.initPrototype();
  }

  initPrototype() {
    if (!localStorage.getItem('proto_users')) {
      const defaultUsers = [
        { id: 'u1', email: 'user@test.com', password: 'password', username: 'neighbor', full_name: 'Neighbor User', role: 'user' },
        { id: 'u2', email: 'worker@test.com', password: 'password', username: 'worker', full_name: 'Skill Provider', role: 'worker' },
        { id: 'u3', email: 'admin@test.com', password: 'password', username: 'admin', full_name: 'System Admin', role: 'admin' }
      ];
      localStorage.setItem('proto_users', JSON.stringify(defaultUsers));
    }
    if (!localStorage.getItem('proto_listings')) {
      localStorage.setItem('proto_listings', JSON.stringify([]));
    }
  }

  async checkBackend() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1000);
      const res = await fetch(`${API_BASE_URL}/health`, { signal: controller.signal });
      clearTimeout(timeoutId);
      this.isPrototypeMode = !res.ok;
    } catch (e) {
      this.isPrototypeMode = true;
    }
    if (this.isPrototypeMode) {
      console.warn("Backend not detected. Running in PROTOTYPE MODE (LocalStorage)");
    }
  }

  // Auth Endpoints
  async register(email, password, username, full_name) {
    await this.checkBackend();
    if (this.isPrototypeMode) {
      const users = JSON.parse(localStorage.getItem('proto_users'));
      if (users.find(u => u.email === email)) throw new Error('Email already exists');
      const newUser = { id: 'u' + Date.now(), email, password, username, full_name, role: 'user' };
      users.push(newUser);
      localStorage.setItem('proto_users', JSON.stringify(users));
      const data = { token: 'proto_token_' + Date.now(), user: newUser };
      this.setToken(data.token);
      this.setUser(data.user);
      return data;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, username, full_name })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Registration failed');
      
      this.setToken(data.token);
      this.setUser(data.user);
      return data;
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    }
  }

  async login(email, password) {
    await this.checkBackend();
    if (this.isPrototypeMode) {
      const users = JSON.parse(localStorage.getItem('proto_users'));
      const user = users.find(u => u.email === email && u.password === password);
      if (!user) throw new Error('Invalid credentials');
      const data = { token: 'proto_token_' + Date.now(), user };
      this.setToken(data.token);
      this.setUser(data.user);
      return data;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');
      
      this.setToken(data.token);
      this.setUser(data.user);
      return data;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  }

  async logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('userRole');
    window.location.href = 'login.html';
  }

  async verifyToken() {
    if (!this.token) return null;
    if (this.token.startsWith('proto_')) return { valid: true, user: this.user };

    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify`, {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      if (!response.ok) {
        this.logout();
        return null;
      }
      return await response.json();
    } catch (error) {
      return null;
    }
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  setUser(user) {
    this.user = user;
    localStorage.setItem('user', JSON.stringify(user));
  }

  // Listings Endpoints
  async getListings(category = '', search = '', status = 'available') {
    await this.checkBackend();
    if (this.isPrototypeMode) {
      let listings = JSON.parse(localStorage.getItem('proto_listings'));
      if (category) listings = listings.filter(l => l.category === category);
      if (search) listings = listings.filter(l => l.title.toLowerCase().includes(search.toLowerCase()));
      return listings;
    }

    try {
      const params = new URLSearchParams({ category, search, status });
      const response = await fetch(`${API_BASE_URL}/listings?${params}`);
      return await response.json();
    } catch (error) {
      console.error("Error fetching listings:", error);
      return [];
    }
  }

  async createListing(title, description, category, image_url = '') {
    await this.checkBackend();
    if (this.isPrototypeMode) {
      const listings = JSON.parse(localStorage.getItem('proto_listings'));
      const newListing = {
        _id: 'l' + Date.now(),
        title,
        description,
        category,
        image_url,
        username: this.user.username,
        user_id: this.user.id || this.user._id,
        created_at: new Date().toISOString()
      };
      listings.push(newListing);
      localStorage.setItem('proto_listings', JSON.stringify(listings));
      return newListing;
    }

    const response = await fetch(`${API_BASE_URL}/listings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify({ title, description, category, image_url })
    });
    return await response.json();
  }

  // ... other methods can follow similar patterns if needed
  async getUserProfile(userId) {
    await this.checkBackend();
    if (this.isPrototypeMode) {
      const users = JSON.parse(localStorage.getItem('proto_users'));
      const user = users.find(u => u.id === userId || u._id === userId);
      const listings = JSON.parse(localStorage.getItem('proto_listings')).filter(l => l.user_id === userId);
      return { user, listings, reviews: [] };
    }
    const response = await fetch(`${API_BASE_URL}/users/${userId}`);
    return await response.json();
  }

  async getInbox() { return []; }
  async getConversation(id) { return []; }
}

const api = new API();
window.api = api;
export default api;
