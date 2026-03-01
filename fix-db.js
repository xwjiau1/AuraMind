import Database from 'better-sqlite3';
const db = new Database('auramind.db');
const records = db.prepare('SELECT * FROM records').all();
console.log(records);
for (const r of records) {
  if (r.tags === '[object Object]') {
    db.prepare('UPDATE records SET tags = ? WHERE id = ?').run('[]', r.id);
  }
  if (r.metadata === '[object Object]') {
    db.prepare('UPDATE records SET metadata = ? WHERE id = ?').run('{}', r.id);
  }
}
