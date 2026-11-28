const { connect, json } = require('../lib/db');

exports.handler = async () => {
  let db;
  try {
    db = await connect();
    const [rows] = await db.query(
      `SELECT st.id, st.first_name, st.last_name, st.project_title, st.email, st.phone,
              s.id AS slot_id, s.starts_at, s.ends_at
         FROM students st JOIN slots s ON s.id = st.slot_id
        ORDER BY s.starts_at, s.id, st.last_name, st.first_name`);
    return json(200, { students: rows });
  } catch (e) {
    console.error(e);
    return json(500, { error: 'Could not load students.' });
  } finally {
    if (db) await db.end();
  }
};
