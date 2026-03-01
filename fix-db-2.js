import Database from 'better-sqlite3';
const db = new Database('auramind.db');
const records = db.prepare('SELECT * FROM records').all();
console.log(records);
for (const r of records) {
  let tags = r.tags;
  let metadata = r.metadata;
  let updated = false;

  if (tags && tags.startsWith('"[')) {
    tags = JSON.parse(tags);
    updated = true;
  }
  if (metadata && metadata.startsWith('"{')) {
    metadata = JSON.parse(metadata);
    updated = true;
  }

  if (updated) {
    db.prepare('UPDATE records SET tags = ?, metadata = ? WHERE id = ?').run(tags, metadata, r.id);
  }
}
