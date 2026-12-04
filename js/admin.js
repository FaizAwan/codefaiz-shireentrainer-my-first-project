// Demo admin credentials. Change these before real use.
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'BlueEyes2024';
const SESSION_KEY = 'be_admin_logged_in';

const loginView = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const tableBody = document.getElementById('enquiry-body');
const emptyMsg = document.getElementById('empty-msg');
const searchInput = document.getElementById('search');

function getEnquiries() {
  return JSON.parse(localStorage.getItem('enquiries') || '[]');
}

function saveEnquiries(list) {
  localStorage.setItem('enquiries', JSON.stringify(list));
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function formatDate(iso) {
  return new Date(iso).toLocaleString();
}

function showDashboard() {
  loginView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  renderStats();
  renderTable();
}

function showLogin() {
  dashboardView.classList.add('hidden');
  loginView.classList.remove('hidden');
}

function renderStats() {
  const list = getEnquiries();
  const today = new Date().toDateString();
  document.getElementById('stat-total').textContent = list.length;
  document.getElementById('stat-today').textContent =
    list.filter(e => new Date(e.submittedAt).toDateString() === today).length;
  document.getElementById('stat-courses').textContent =
    new Set(list.map(e => e.course)).size;
}

function renderTable() {
  const query = searchInput.value.trim().toLowerCase();
  const list = getEnquiries();
  const filtered = list
    .map((e, index) => ({ ...e, index }))
    .filter(e => !query ||
      [e.name, e.email, e.course].some(v => (v || '').toLowerCase().includes(query)))
    .reverse();

  tableBody.innerHTML = filtered.map((e, i) => `
    <tr class="hover:bg-slate-50">
      <td class="px-4 py-3">${filtered.length - i}</td>
      <td class="px-4 py-3 font-medium">${escapeHtml(e.name)}</td>
      <td class="px-4 py-3">${escapeHtml(e.email)}</td>
      <td class="px-4 py-3">${escapeHtml(e.phone)}</td>
      <td class="px-4 py-3">${escapeHtml(e.course)}</td>
      <td class="px-4 py-3 max-w-xs truncate">${escapeHtml(e.message)}</td>
      <td class="px-4 py-3 whitespace-nowrap">${formatDate(e.submittedAt)}</td>
      <td class="px-4 py-3">
        <button data-delete="${e.index}" class="text-red-600 hover:underline font-semibold">Delete</button>
      </td>
    </tr>`).join('');

  emptyMsg.classList.toggle('hidden', filtered.length > 0);
}

function exportCsv() {
  const list = getEnquiries();
  if (!list.length) { alert('There are no enrolments to export.'); return; }
  const header = ['Name', 'Email', 'Phone', 'Course', 'Message', 'Date'];
  const rows = list.map(e => [e.name, e.email, e.phone, e.course, e.message, e.submittedAt]
    .map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(','));
  const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'enrolments.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

// Login
loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const user = document.getElementById('username').value.trim();
  const pass = document.getElementById('password').value;
  if (user === ADMIN_USER && pass === ADMIN_PASS) {
    sessionStorage.setItem(SESSION_KEY, 'yes');
    loginError.classList.add('hidden');
    loginForm.reset();
    showDashboard();
  } else {
    loginError.classList.remove('hidden');
  }
});

// Logout
document.getElementById('logout-btn').addEventListener('click', () => {
  sessionStorage.removeItem(SESSION_KEY);
  showLogin();
});

// Search
searchInput.addEventListener('input', renderTable);

// Delete single enrolment
tableBody.addEventListener('click', (event) => {
  const index = event.target.dataset.delete;
  if (index === undefined) return;
  if (!confirm('Delete this enrolment?')) return;
  const list = getEnquiries();
  list.splice(Number(index), 1);
  saveEnquiries(list);
  renderStats();
  renderTable();
});

// Export and clear
document.getElementById('export-btn').addEventListener('click', exportCsv);
document.getElementById('clear-btn').addEventListener('click', () => {
  if (!confirm('Delete ALL enrolments? This cannot be undone.')) return;
  saveEnquiries([]);
  renderStats();
  renderTable();
});

// Keep the session between page refreshes
if (sessionStorage.getItem(SESSION_KEY) === 'yes') {
  showDashboard();
} else {
  showLogin();
}