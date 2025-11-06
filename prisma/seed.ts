import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { email: 'master@empresa.com' },
    update: {},
    create: {
      name: 'Master',
      email: 'master@empresa.com',
      password,
      role: UserRole.MASTER,
    },
  });
}

main().catch(console.error);
