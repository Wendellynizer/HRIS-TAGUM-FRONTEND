const fs = require('fs');
const path = require('path');
const dir = 'src/components/pds/tables';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.vue'));

files.forEach(f => {
  const filePath = path.join(dir, f);
  let content = fs.readFileSync(filePath, 'utf8');

  content = content.replace("<script setup>\nimport { inject } from 'vue'\nconst pdsCanEdit = inject('pdsCanEdit', { value: true })", '<script setup>\nconst pdsCanEdit = inject(\'pdsCanEdit\', { value: true })');

  fs.writeFileSync(filePath, content, 'utf8');
});
