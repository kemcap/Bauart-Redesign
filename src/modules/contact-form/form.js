// Modul contact-form: ohne Endpunkt wird nichts gesendet (A7).
document.querySelectorAll('[data-contact-form]').forEach((form) => {
  if (form.dataset.endpoint) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.querySelector('.form-status').textContent = form.dataset.status || '';
  });
});
