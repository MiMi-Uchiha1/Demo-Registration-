const NAME = /^[A-Za-z]+$/;
const ID = /^\d{8}$/;
const PHONE = /^\d{3}-\d{3}-\d{4}$/;
const EMAIL = /^[A-Za-z0-9]+@((?:[A-Za-z0-9]{1,20}\.)+[A-Za-z0-9]{1,20})$/;

function validate(d) {
  const errors = {};
  const s = (k) => String(d[k] ?? '').trim();

  if (!ID.test(s('id'))) errors.id = 'ID must be exactly 8 digits.';
  if (!NAME.test(s('firstName'))) errors.firstName = 'First name is required and may contain letters only.';
  if (!NAME.test(s('lastName'))) errors.lastName = 'Last name is required and may contain letters only.';
  if (!s('projectTitle') || s('projectTitle').length > 120) errors.projectTitle = 'Project title is required (max 120 characters).';

  const m = EMAIL.exec(s('email'));
  if (!m || m[1].length > 80) errors.email = 'Use a format like name@domain.com (letters/digits only; domain max 80 characters).';

  if (!PHONE.test(s('phone'))) errors.phone = 'Phone must look like 999-999-9999.';
  if (!Number.isInteger(Number(d.slotId)) || Number(d.slotId) < 1) errors.slotId = 'Please choose a time slot.';
  return errors;
}

module.exports = { validate };
