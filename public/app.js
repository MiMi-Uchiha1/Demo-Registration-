const form = document.getElementById('form');
const slotSelect = document.getElementById('slotId');
const msg = document.getElementById('msg');
const dlg = document.getElementById('confirm');

const RULES = {
  id: [/^\d{8}$/, 'ID must be exactly 8 digits.'],
  firstName: [/^[A-Za-z]+$/, 'First name is required and may contain letters only.'],
  lastName: [/^[A-Za-z]+$/, 'Last name is required and may contain letters only.'],
  email: [/^[A-Za-z0-9]+@((?:[A-Za-z0-9]{1,20}\.)+[A-Za-z0-9]{1,20})$/, 'Use a format like name@domain.com (domain max 80 characters).'],
  phone: [/^\d{3}-\d{3}-\d{4}$/, 'Phone must look like 999-999-9999.'],
  projectTitle: [/^.{1,120}$/, 'Project title is required.']
};

function setError(field, text) {
  const el = form.elements[field];
  if (el && el.classList) el.classList.toggle('invalid', !!text);
  const box = document.querySelector(`.err[data-for="${field}"]`);
  if (box) box.textContent = text || '';
}
function clientValidate() {
  const errors = {};
  for (const [f, [re, text]] of Object.entries(RULES)) {
    const v = form.elements[f].value.trim();
    const m = re.exec(v);
    if (!m || (f === 'email' && m[1].length > 80)) errors[f] = text;
  }
  if (!slotSelect.value) errors.slotId = 'Please choose a time slot.';
  return errors;
}
function showErrors(errors) {
  for (const f of [...Object.keys(RULES), 'slotId']) setError(f, errors[f]);
}
function showMsg(text, ok) { msg.textContent = text; msg.className = 'msg ' + (ok ? 'ok' : 'bad'); }

async function loadSlots() {
  const { data } = await api('/api/slots');
  if (!data.slots) { slotSelect.innerHTML = '<option value="">Could not load slots</option>'; return; }
  const keep = slotSelect.value;
  slotSelect.innerHTML = '<option value="">-- Select a time slot --</option>';
  data.slots.forEach((s, i) => {
    const full = s.remaining <= 0;
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.disabled = full;
    opt.textContent = full
      ? `${i + 1}. ${fmtSlot(s)} – FULL (0 seats remaining)`
      : `${i + 1}. ${fmtSlot(s)} – ${s.remaining} seat${s.remaining === 1 ? '' : 's'} remaining`;
    slotSelect.appendChild(opt);
  });
  // keep the student's choice unless that slot just filled up
  const still = [...slotSelect.options].find(o => o.value === keep && !o.disabled);
  if (still) slotSelect.value = keep;
}

async function submit(confirmChange) {
  const body = Object.fromEntries(Object.keys(RULES).map(f => [f, form.elements[f].value.trim()]));
  body.slotId = Number(slotSelect.value);
  body.confirmChange = !!confirmChange;
  const btn = document.getElementById('submit');
  btn.disabled = true;
  try {
    const { status, data } = await api('/api/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    if (status === 400 && data.errors) { showErrors(data.errors); showMsg('Please fix the highlighted fields.', false); }
    else if (data.status === 'already_registered') { dlg.showModal(); }
    else if (data.status === 'registered' || data.status === 'changed') {
      showMsg(data.status === 'registered'
        ? `Thanks ${body.firstName}! You are registered for your time slot.`
        : `Done, ${body.firstName}! Your registration was moved to the new time slot.`, true);
      form.reset(); showErrors({});
    } else showMsg(data.message || data.error || 'Something went wrong.', false);
  } catch { showMsg('Network error. Please try again.', false); }
  btn.disabled = false;
  loadSlots();
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const errors = clientValidate();
  showErrors(errors);
  if (Object.keys(errors).length) { showMsg('Please fix the highlighted fields.', false); return; }
  msg.className = 'msg';
  submit(false);
});
form.addEventListener('input', (e) => { if (e.target.name in RULES) setError(e.target.name, ''); });
slotSelect.addEventListener('change', () => setError('slotId', ''));
document.getElementById('yes').onclick = () => { dlg.close(); submit(true); };
document.getElementById('no').onclick = () => { dlg.close(); showMsg('No changes made. Your original registration is kept.', true); };

loadSlots();
