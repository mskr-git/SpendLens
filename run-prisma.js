require('dotenv').config();
const { execSync } = require('child_process');
try {
  execSync('npx prisma db push --accept-data-loss', { stdio: 'inherit' });
  execSync('npx prisma generate', { stdio: 'inherit' });
  console.log("Success!");
} catch (e) {
  console.error("Failed:", e.message);
}
