// Set the current year in the footer
document.getElementById('year').textContent = new Date().getFullYear();

const form = document.getElementById('enquiry-form');
const successMsg = document.getElementById('form-success');
const errorMsg = document.getElementById('form-error');

function showError(field, message) {
  const el = document.querySelector(`[data-error-for="${field}"]`);
  if (el) el.textContent = message;
}

function clearErrors() {
  document.querySelectorAll('.error-msg').forEach(el => (el.textContent = ''));
}

// Show a success message when FormSubmit redirects back with ?enrolled=1
if (new URLSearchParams(window.location.search).get('enrolled') === '1') {
  successMsg.classList.remove('hidden');
  document.getElementById('contact').scrollIntoView();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearErrors();
  successMsg.classList.add('hidden');
  errorMsg.classList.add('hidden');

  const data = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    course: form.course.value,
    message: form.message.value.trim(),
  };

  let valid = true;
  if (!data.name) { showError('name', 'Please enter your name.'); valid = false; }
  if (!/^\S+@\S+\.\S+$/.test(data.email)) { showError('email', 'Please enter a valid email.'); valid = false; }
  if (!data.course) { showError('course', 'Please choose a course.'); valid = false; }
  if (!valid) return;

  // Keep a local copy for the admin dashboard
  const enquiries = JSON.parse(localStorage.getItem('enquiries') || '[]');
  enquiries.push({ ...data, submittedAt: new Date().toISOString() });
  localStorage.setItem('enquiries', JSON.stringify(enquiries));

  // Send the enrolment by email to aibcshireen@gmail.com using FormSubmit (AJAX, no page reload)
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: new FormData(form),
    });
    if (!response.ok) throw new Error('Request failed');

    form.reset();
    successMsg.classList.remove('hidden');
    successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (err) {
    errorMsg.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Enrolment';
  }
});