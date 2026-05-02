// Auth Prototype via LocalStorage
if (localStorage.getItem('neighborhood_authenticated')) {
  window.location.href = 'index.html';
}

function toggleAuth(type) {
  document.getElementById('login-screen').style.display = type === 'login' ? 'block' : 'none';
  document.getElementById('register-screen').style.display = type === 'register' ? 'block' : 'none';
}

function handleRoleChange(role) {
  const workerFields = document.getElementById('workerFields');
  const adminFields = document.getElementById('adminFields');
  
  if (role === 'worker') {
    workerFields.style.display = 'block';
    adminFields.style.display = 'none';
    document.getElementById('regProf').required = true;
    document.getElementById('regLoc').required = true;
    document.getElementById('regAdminCode').required = false;
  } else if (role === 'admin') {
    workerFields.style.display = 'none';
    adminFields.style.display = 'block';
    document.getElementById('regProf').required = false;
    document.getElementById('regLoc').required = false;
    document.getElementById('regAdminCode').required = true;
  } else {
    workerFields.style.display = 'none';
    adminFields.style.display = 'none';
    document.getElementById('regProf').required = false;
    document.getElementById('regLoc').required = false;
    document.getElementById('regAdminCode').required = false;
  }
}

function handleLoginRoleChange(role) {
  const loginAdminFields = document.getElementById('loginAdminFields');
  if (role === 'admin') {
    loginAdminFields.style.display = 'block';
    document.getElementById('loginAdminCode').required = true;
  } else {
    loginAdminFields.style.display = 'none';
    document.getElementById('loginAdminCode').required = false;
  }
}

// Default Users DB
const defaultDB = [
  { email: 'user@test.com', password: 'password', role: 'user', name: 'Test User' },
  { email: 'worker@test.com', password: 'password', role: 'worker', name: 'Test Worker' },
  { email: 'admin@test.com', password: 'password', role: 'admin', name: 'Test Admin' }
];

if (!localStorage.getItem('usersDB')) {
  localStorage.setItem('usersDB', JSON.stringify(defaultDB));
}

document.getElementById('registerForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const role = document.getElementById('regRole').value;
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  
  const users = JSON.parse(localStorage.getItem('usersDB'));
  if(users.find(u => u.email === email)) {
    alert('Email already exists!');
    return;
  }
  
  const newUser = { role, name, email, password };
  if(role === 'worker') {
    newUser.profession = document.getElementById('regProf').value;
    newUser.location = document.getElementById('regLoc').value;
  } else if(role === 'admin') {
    const adminCode = document.getElementById('regAdminCode').value;
    if (adminCode !== 'admin123') {
      alert('Invalid Admin Secret Code! (Hint: admin123)');
      return;
    }
  }
  
  users.push(newUser);
  localStorage.setItem('usersDB', JSON.stringify(users));
  
  // Auto Login
  doLogin(newUser);
});

document.getElementById('loginForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const selectedRole = document.getElementById('loginRole').value;
  
  if (selectedRole === 'admin') {
    const adminCode = document.getElementById('loginAdminCode').value;
    if (adminCode !== 'admin123') {
      alert('Invalid Admin Access Code! (Hint: admin123)');
      return;
    }
  }
  
  const users = JSON.parse(localStorage.getItem('usersDB'));
  const user = users.find(u => u.email === email && u.password === password && u.role === selectedRole);
  
  if (user) {
    doLogin(user);
  } else {
    alert(`Invalid credentials for ${selectedRole === 'admin' ? 'Administrator' : selectedRole === 'worker' ? 'Service Provider' : 'Normal User'}!`);
  }
});

function doLogin(user) {
  localStorage.setItem('neighborhood_authenticated', 'true');
  localStorage.setItem('userRole', user.role);
  localStorage.setItem('userName', user.name);
  if (user.profession) localStorage.setItem('userProf', user.profession);
  
  window.location.href = 'index.html';
}
