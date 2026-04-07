import { prisma } from '../src/lib/prisma';

async function main() {
  console.log('Seeding is now managed through NextAuth createUser events for multi-tenancy.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
