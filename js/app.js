// Set the current year in the footer
document.getElementById('year').textContent = new Date().getFullYear();

// Enquiry form: validate, save to localStorage, show success message
const form = document.getElementById('enquiry-form');
const successMsg = document.getElementById('form-success');

function showError(field, message) {
  const el = document.querySelector(`[data-error-for="${field}"]`);
  if (el) el.textContent = message;
}

function clearErrors() {
  document.querySelectorAll('.error-msg').forEach(el => (el.textContent = ''));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearErrors();
  successMsg.classList.add('hidden');

  const data = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    course: form.course.value,
    message: form.message.value.trim(),
  };

  let valid = true;
  if (!data.name) { showError('name', 'Please enter your name.'); valid = false; }
  if (!/^\S+@\S+\.\S+$/.test(data.email)) { showError('email', 'Please enter a valid email.'); valid = false; }
  if (!data.course) { showError('course', 'Please choose a course.'); valid = false; }
  if (!valid) return;

  // Save enquiries locally (replace with a fetch() to a PHP/MySQL endpoint later)
  const enquiries = JSON.parse(localStorage.getItem('enquiries') || '[]');
  enquiries.push({ ...data, submittedAt: new Date().toISOString() });
  localStorage.setItem('enquiries', JSON.stringify(enquiries));

  form.reset();
  successMsg.classList.remove('hidden');
});