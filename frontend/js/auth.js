import api from './api.js';

document.addEventListener('DOMContentLoaded', () => {
  // Check if already logged in
  const token = localStorage.getItem('auth_token');
  if (token) {
    window.location.href = 'index.html';
    return;
  }

  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginScreen = document.getElementById('login-screen');
  const registerScreen = document.getElementById('register-screen');
  const switchToRegister = document.getElementById('switch-to-register');
  const switchToLogin = document.getElementById('switch-to-login');

  // Initialize Lucide icons
  lucide.createIcons();

  // Form switching
  switchToRegister.addEventListener('click', (e) => {
    e.preventDefault();
    loginScreen.classList.add('hidden');
    registerScreen.classList.remove('hidden');
    lucide.createIcons();
  });

  switchToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    registerScreen.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    lucide.createIcons();
  });

  // Login Form
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const submitBtn = document.getElementById('submit-btn');

    // Validation
    if (!validateEmail(email)) {
      showError('email-error', 'Invalid email address');
      return;
    }

    if (password.length < 6) {
      showError('password-error', 'Password must be at least 6 characters');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Signing in...';

    try {
      const response = await api.login(email, password);

      if (response && response.token) {
        api.setToken(response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        window.location.href = 'index.html';
      }
    } catch (error) {
      console.error('Login error:', error);
      showError('login-error', 'Invalid email or password');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Sign In';
    }
  });

  // Register Form
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const fullName = document.getElementById('full-name').value.trim();
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const registerBtn = document.getElementById('register-btn');

    // Validation
    if (!fullName) {
      showError('fullname-error', 'Full name is required');
      return;
    }

    if (username.length < 3) {
      showError('username-error', 'Username must be at least 3 characters');
      return;
    }

    if (!validateEmail(email)) {
      showError('reg-email-error', 'Invalid email address');
      return;
    }

    if (password.length < 6) {
      showError('reg-password-error', 'Password must be at least 6 characters');
      return;
    }

    registerBtn.disabled = true;
    registerBtn.innerHTML = '<span class="spinner"></span> Creating account...';

    try {
      const response = await api.register(email, password, username, fullName);

      if (response && response.token) {
        api.setToken(response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        window.location.href = 'index.html';
      }
    } catch (error) {
      console.error('Register error:', error);
      showError('register-error', 'Registration failed. Please try again.');
    } finally {
      registerBtn.disabled = false;
      registerBtn.innerHTML = 'Create Account';
    }
  });

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  function showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
      element.textContent = message;
    }
  }

  function clearErrors() {
    document.querySelectorAll('.error-text').forEach(el => {
      el.textContent = '';
    });
  }
});
