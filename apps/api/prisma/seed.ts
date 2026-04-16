import '../src/config/bootstrap-env';

import { PrismaClient } from '@prisma/client';

import { loadEnv } from '../src/config/env';
import { hashPassword } from '../src/lib/password';

const prisma = new PrismaClient();

const seed = async () => {
  const env = loadEnv();
  const passwordHash = await hashPassword(env.ADMIN_PASSWORD);

  await prisma.admin.upsert({
    where: { email: env.ADMIN_EMAIL.toLowerCase() },
    update: {
      passwordHash
    },
    create: {
      email: env.ADMIN_EMAIL.toLowerCase(),
      passwordHash
    }
  });
};

seed()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
