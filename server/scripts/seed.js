import bcrypt from 'bcryptjs';

const DEMO = { email: 'demo@example.com', password: 'Demo@12345', name: 'Demo User' };

let pool;
try {
  ({ pool } = await import('../src/config/db.js'));
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [DEMO.email]);
  if (existing.length > 0) {
    console.log('seed: user demo đã tồn tại, bỏ qua');
  } else {
    const hash = await bcrypt.hash(DEMO.password, 10);
    const [res] = await pool.query('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)', [
      DEMO.email,
      hash,
      DEMO.name,
    ]);
    const rows = [1, 2, 3].map((n) => [res.insertId, `Item mẫu ${n}`, `Mô tả cho item mẫu ${n}`]);
    await pool.query('INSERT INTO items (owner_id, title, description) VALUES ?', [rows]);
    console.log(`seed: đã tạo ${DEMO.email} / ${DEMO.password} cùng ${rows.length} item`);
  }
} catch (err) {
  console.error(`[seed] thất bại: ${err.message || err.code || String(err)}`);
  process.exitCode = 1;
} finally {
  await pool?.end();
}
