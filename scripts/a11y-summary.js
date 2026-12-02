const fs = require('fs');
const path = require('path');

const dir = 'a11y-results';
const rows = [];

if (fs.existsSync(dir)) {
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const page = path.basename(file, '.json');
    const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf-8'));
    for (const v of data.violations) {
      rows.push(`| ${page} | ${v.id} | ${v.impact} | ${v.nodes.length} | ${v.help} |`);
    }
  }
}

console.log('## Accessibility scan (WCAG 2.2 AA)\n');
if (rows.length === 0) {
  console.log('No violations found.');
} else {
  console.log('| Page | Rule | Impact | Nodes | Description |');
  console.log('|---|---|---|---|---|');
  rows.forEach((r) => console.log(r));
}