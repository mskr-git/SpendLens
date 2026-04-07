const { execSync } = require('child_process');
const fs = require('fs');
try {
  const result = execSync('npx prisma validate', { encoding: 'utf-8' });
  fs.writeFileSync('out.txt', result, 'utf-8');
} catch (e) {
  fs.writeFileSync('out.txt', e.stderr, 'utf-8');
}
