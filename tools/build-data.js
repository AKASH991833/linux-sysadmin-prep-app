#!/usr/bin/env node
// Validates content/*.json and writes www/js/data.js
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'content');
const out = path.join(__dirname, '..', 'js', 'data.js');

const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
const errors = [];
const warnings = [];
const topics = [];
const seenTopicIds = new Set();

for (const f of files) {
  let t;
  try { t = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); }
  catch (e) { errors.push(`${f}: invalid JSON - ${e.message}`); continue; }

  for (const k of ['id', 'title', 'icon', 'level', 'summary', 'learn', 'commands', 'qa', 'mcq']) {
    if (t[k] === undefined) errors.push(`${f}: missing field ${k}`);
  }
  if (!t.id || !t.title) continue;
  if (seenTopicIds.has(t.id)) errors.push(`${f}: duplicate topic id ${t.id}`);
  seenTopicIds.add(t.id);
  if (!['Basic', 'Intermediate', 'Advanced'].includes(t.level)) errors.push(`${f}: bad level ${t.level}`);

  const seenQ = new Set();
  (t.mcq || []).forEach((m, i) => {
    const where = `${f} mcq[${i}]`;
    if (typeof m.q !== 'string' || !m.q.trim()) errors.push(`${where}: empty question`);
    if (!Array.isArray(m.o) || m.o.length !== 4) errors.push(`${where}: needs exactly 4 options`);
    if (typeof m.a !== 'number' || m.a < 0 || m.a > 3) errors.push(`${where}: answer index out of range`);
    if (!m.e || !m.e.trim()) errors.push(`${where}: missing explanation`);
    const uniq = new Set((m.o || []).map(x => String(x).trim().toLowerCase()));
    if (uniq.size !== (m.o || []).length) errors.push(`${where}: duplicate option text`);
    const key = (m.q || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seenQ.has(key)) warnings.push(`${where}: duplicate question text within topic`);
    seenQ.add(key);
  });
  (t.qa || []).forEach((q, i) => {
    if (!q.q || !q.a) errors.push(`${f} qa[${i}]: missing q or a`);
  });
  (t.learn || []).forEach((l, i) => {
    if (!l.t || !l.d) errors.push(`${f} learn[${i}]: missing t or d`);
    if (l.b && (!Array.isArray(l.b.cols) || !Array.isArray(l.b.rows))) errors.push(`${f} learn[${i}]: bad breakdown`);
  });
  (t.commands || []).forEach((c, i) => {
    if (!c.c || !c.w) errors.push(`${f} commands[${i}]: missing c or w`);
  });
  topics.push(t);
}

// global duplicate MCQ questions across topics
const globalQ = new Map();
topics.forEach(t => (t.mcq || []).forEach(m => {
  const k = m.q.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (globalQ.has(k)) warnings.push(`duplicate MCQ across topics: "${m.q.slice(0, 60)}" in ${globalQ.get(k)} and ${t.id}`);
  else globalQ.set(k, t.id);
}));

const stats = {
  topics: topics.length,
  learn: topics.reduce((a, t) => a + t.learn.length, 0),
  commands: topics.reduce((a, t) => a + t.commands.length, 0),
  qa: topics.reduce((a, t) => a + t.qa.length, 0),
  mcq: topics.reduce((a, t) => a + t.mcq.length, 0),
};

if (errors.length) {
  console.error('VALIDATION ERRORS:\n' + errors.join('\n'));
  process.exit(1);
}
if (warnings.length) console.error('warnings:\n' + warnings.join('\n'));

const payload = { generated: new Date().toISOString(), stats, topics };
fs.writeFileSync(out, 'window.CONTENT=' + JSON.stringify(payload) + ';\n');
console.log('wrote', out, JSON.stringify(stats), (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
