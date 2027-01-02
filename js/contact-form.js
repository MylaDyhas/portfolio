'use strict';

(() => {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const fields = [...form.querySelectorAll('input[required], textarea[required]')];
  const draft = document.getElementById('contact-form-draft');
  const touched = new Set();

  function validate(field) {
    const invalid = field.type === 'checkbox'
      ? !field.checked || !field.validity.valid
      : !field.value.trim() || !field.validity.valid;
    const error = document.getElementById(field.getAttribute('aria-describedby'));
    if (field.type === 'email') {
      const empty = !field.value.trim();
      document.getElementById('contact-email-empty').hidden = !empty;
      document.getElementById('contact-email-invalid').hidden = empty;
    }
    if (invalid) {
      field.setAttribute('aria-invalid', 'true');
      error.hidden = false;
    } else {
      field.removeAttribute('aria-invalid');
      error.hidden = true;
    }
    return !invalid;
  }

  // This is a static site: validation runs locally and no data is sent to a service.
  // Mailto lets the visitor review and send a draft in their own email app.
  form.noValidate = true;
  fields.forEach(field => {
    field.addEventListener('blur', () => {
      touched.add(field);
      validate(field);
    });
    field.addEventListener('input', () => {
      if (touched.has(field)) validate(field);
      draft.hidden = true;
    });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    draft.hidden = true;
    fields.forEach(field => touched.add(field));
    const valid = fields.map(validate);
    const firstInvalid = valid.indexOf(false);
    if (firstInvalid !== -1) {
      fields[firstInvalid].focus();
      return;
    }
    const data = new FormData(form);
    const name = String(data.get('name')).trim();
    const email = String(data.get('email')).trim();
    const subject = String(data.get('subject')).trim();
    const message = String(data.get('message')).trim();
    const body = message + '\n\n' + name + '\n' + email;
    const mailto = form.action + '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
    draft.hidden = false;
    // We deliberately keep the entered values and do not claim delivery.
    window.location.href = mailto;
  });
})();
