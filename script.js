// Toggle del menú en móvil
const menuToggle = document.getElementById('menu-toggle');
const mainNav = document.getElementById('main-nav');
menuToggle &&
  menuToggle.addEventListener('click', () => {
    mainNav.classList.toggle('open');
  });

// Elementos del formulario
const form = document.getElementById('register-form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const countrySelect = document.getElementById('country');
const formMessage = document.getElementById('form-message');
const usersTbody = document.getElementById('users-tbody');

// Estado simple en memoria para usuarios (persistencia en localStorage)
const STORAGE_KEY = 'users_v1';
const users = [];

// Inicializar desde localStorage si existe
(function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) users.push(...parsed);
    }
  } catch (e) {
    console.warn('No se pudo leer storage', e);
  }
})();

// Función pública para que el componente Vue lea el número de usuarios
window.getUsersCount = () => users.length;

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  } catch (e) {
    console.warn('No se pudo guardar en storage', e);
  }
}

function emitUsersUpdated() {
  const ev = new CustomEvent('usersUpdated', { detail: users.length });
  window.dispatchEvent(ev);
}

function setError(fieldName, message) {
  const el = document.querySelector(`.error[data-for="${fieldName}"]`);
  if (el) el.textContent = message || '';
}

function clearErrors() {
  document.querySelectorAll('.error').forEach((e) => (e.textContent = ''));
  formMessage.textContent = '';
  formMessage.style.color = '';
}

function validate() {
  clearErrors();
  let ok = true;
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const country = countrySelect.value;

  if (!name) {
    setError('name', 'El nombre es obligatorio.');
    ok = false;
  }
  if (!email) {
    setError('email', 'El correo es obligatorio.');
    ok = false;
  } else if (!email.includes('@')) {
    setError('email', 'El correo debe contener "@".');
    ok = false;
  }
  if (!password) {
    setError('password', 'La contraseña es obligatoria.');
    ok = false;
  } else if (password.length < 6) {
    setError('password', 'La contraseña debe tener al menos 6 caracteres.');
    ok = false;
  }
  if (!country) {
    setError('country', 'Seleccione un país.');
    ok = false;
  }

  return ok;
}

function renderUsers() {
  usersTbody.innerHTML = '';
  users.forEach((u) => {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.textContent = u.name;
    tdName.setAttribute('data-label', 'Nombre');
    const tdEmail = document.createElement('td');
    tdEmail.textContent = u.email;
    tdEmail.setAttribute('data-label', 'Correo');
    const tdCountry = document.createElement('td');
    tdCountry.textContent = u.country;
    tdCountry.setAttribute('data-label', 'País');
    tr.appendChild(tdName);
    tr.appendChild(tdEmail);
    tr.appendChild(tdCountry);

    // Acción: eliminar usuario
    const tdActions = document.createElement('td');
    const btnDel = document.createElement('button');
    btnDel.textContent = 'Eliminar';
    btnDel.className = 'btn btn-ghost btn-danger';
    btnDel.addEventListener('click', () => {
      // eliminar por índice (buscar u)
      const idx = users.findIndex(
        (x) =>
          x.email === u.email && x.name === u.name && x.country === u.country
      );
      if (idx !== -1) {
        users.splice(idx, 1);
        saveToStorage();
        renderUsers();
        emitUsersUpdated();
      }
    });
    tdActions.appendChild(btnDel);
    tr.appendChild(tdActions);
    usersTbody.appendChild(tr);
  });
}

form &&
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    formMessage.textContent = '';

    if (!validate()) {
      formMessage.textContent = 'Por favor corrige los errores.';
      formMessage.style.color = 'var(--danger)';
      return;
    }

    // Si pasa validación
    const newUser = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      country: countrySelect.value,
    };

    users.push(newUser);
    saveToStorage();
    renderUsers();
    emitUsersUpdated();

    formMessage.textContent = 'Registro exitoso.';
    formMessage.style.color = 'green';

    // Limpiar formulario
    form.reset();
  });

// Pequeño hook para accesibilidad: cerrar menú al hacer click en enlaces
document
  .querySelectorAll('#main-nav a')
  .forEach((a) =>
    a.addEventListener('click', () => mainNav.classList.remove('open'))
  );

// Render inicial (si hubiera datos)
renderUsers();

// ---- Tema oscuro / claro ----
const THEME_KEY = 'site_theme';
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(theme) {
  if (theme === 'dark')
    document.documentElement.setAttribute('data-theme', 'dark');
  else document.documentElement.removeAttribute('data-theme');
}

// Inicializar tema: preferencia guardada o preferencia del sistema
(function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) applyTheme(saved);
  else if (
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  )
    applyTheme('dark');
  // Actualizar icono
  if (themeToggle)
    themeToggle.textContent =
      document.documentElement.getAttribute('data-theme') === 'dark'
        ? '☀️'
        : '🌙';
})();

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const nowDark =
      document.documentElement.getAttribute('data-theme') === 'dark';
    const newTheme = nowDark ? 'light' : 'dark';
    applyTheme(newTheme === 'dark' ? 'dark' : null);
    localStorage.setItem(THEME_KEY, newTheme);
    themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
  });
}
