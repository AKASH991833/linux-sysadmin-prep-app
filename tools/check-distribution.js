// Reports answer-position and option-length distribution of the MCQ bank.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'content');
const topics = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()
  .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));

let pos = [0,0,0,0], total = 0, longestCorrect = 0, longestTies = 0, gaps = [];
const worst = [];
for (const t of topics) {
  t.mcq.forEach((m, i) => {
    total++;
    pos[m.a]++;
    const lens = m.o.map(o => String(o).length);
    const max = Math.max(...lens);
    const maxCount = lens.filter(l => l === max).length;
    if (lens[m.a] === max) {
      if (maxCount === 1) { longestCorrect++; gaps.push(lens[m.a] - Math.max(...lens.filter((_, j) => j !== m.a))); }
      else longestTies++;
    }
    const others = lens.filter((_, j) => j !== m.a);
    const gap = lens[m.a] - Math.max(...others);
    if (gap > 6) worst.push({ topic: t.id, i, gap, q: m.q.slice(0, 50), correct: m.o[m.a], opts: m.o });
  });
}
const pct = n => (100 * n / total).toFixed(0) + '%';
console.log('questions:', total);
console.log('answer position  A:', pos[0], ' B:', pos[1], ' C:', pos[2], ' D:', pos[3]);
console.log('  share          A:', pct(pos[0]), ' B:', pct(pos[1]), ' C:', pct(pos[2]), ' D:', pct(pos[3]));
console.log('correct is unique longest:', longestCorrect, '(' + pct(longestCorrect) + ')');
console.log('correct ties for longest:', longestTies, '(' + pct(longestTies) + ')');
if (gaps.length) console.log('median length gap when uniquely longest:', gaps.sort((a,b)=>a-b)[Math.floor(gaps.length/2)]);
console.log('questions where correct is >6 chars longer than any distractor:', worst.length);
fs.writeFileSync('/tmp/worst.json', JSON.stringify(worst, null, 1));
console.log('examples:', worst.slice(0, 6).map(w => `${w.topic}[${w.i}] +${w.gap}: ${w.correct}`).join('\n          '));
