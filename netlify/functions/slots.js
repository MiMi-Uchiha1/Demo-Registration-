const { connect, json } = require('../lib/db');

exports.handler = async () => {
  let db;
  try {
    db = await connect();
    const [rows] = await db.query(
      `SELECT s.id, s.starts_at, s.ends_at, s.capacity,
              s.capacity - COUNT(st.id) AS remaining
         FROM slots s LEFT JOIN students st ON st.slot_id = s.id
        GROUP BY s.id ORDER BY s.starts_at, s.id`);
    return json(200, { slots: rows });
  } catch (e) {
    console.error(e);
    return json(500, { error: 'Could not load time slots.' });
  } finally {
    if (db) await db.end();
  }
};
