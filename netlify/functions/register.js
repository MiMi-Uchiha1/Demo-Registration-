const { connect, json } = require('../lib/db');
const { validate } = require('../lib/validate');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

  let d;
  try { d = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Invalid JSON' }); }

  const errors = validate(d);
  if (Object.keys(errors).length) return json(400, { status: 'invalid', errors });

  const v = {
    id: String(d.id).trim(), firstName: d.firstName.trim(), lastName: d.lastName.trim(),
    projectTitle: d.projectTitle.trim(), email: d.email.trim(), phone: d.phone.trim(),
    slotId: Number(d.slotId)
  };

  let db;
  try {
    db = await connect();
    await db.beginTransaction();

    const [[slot]] = await db.query('SELECT id, capacity FROM slots WHERE id = ? FOR UPDATE', [v.slotId]);
    if (!slot) { await db.rollback(); return json(400, { status: 'invalid', errors: { slotId: 'That time slot does not exist.' } }); }

    const [[existing]] = await db.query('SELECT slot_id FROM students WHERE id = ? FOR UPDATE', [v.id]);

    if (existing && existing.slot_id === v.slotId) {
      await db.rollback();
      return json(409, { status: 'same_slot', message: 'You are already registered for this time slot.' });
    }
    if (existing && !d.confirmChange) {
      await db.rollback();
      return json(409, { status: 'already_registered', currentSlotId: existing.slot_id,
        message: 'This ID is already registered. Do you want to move to the new time slot?' });
    }

    const [[{ taken }]] = await db.query('SELECT COUNT(*) AS taken FROM students WHERE slot_id = ?', [v.slotId]);
    if (taken >= slot.capacity) {
      await db.rollback();
      return json(409, { status: 'slot_full', message: 'Sorry, that time slot just filled up. Please choose another.' });
    }

    if (existing) {
      await db.query(
        `UPDATE students SET first_name=?, last_name=?, project_title=?, email=?, phone=?, slot_id=? WHERE id=?`,
        [v.firstName, v.lastName, v.projectTitle, v.email, v.phone, v.slotId, v.id]);
      await db.commit();
      return json(200, { status: 'changed', message: 'Your registration was moved to the new time slot.' });
    }

    await db.query(
      `INSERT INTO students (id, first_name, last_name, project_title, email, phone, slot_id) VALUES (?,?,?,?,?,?,?)`,
      [v.id, v.firstName, v.lastName, v.projectTitle, v.email, v.phone, v.slotId]);
    await db.commit();
    return json(201, { status: 'registered', message: 'You are registered!' });
  } catch (e) {
    console.error(e);
    if (db) { try { await db.rollback(); } catch {} }
    return json(500, { error: 'Server error. Please try again.' });
  } finally {
    if (db) await db.end();
  }
};
