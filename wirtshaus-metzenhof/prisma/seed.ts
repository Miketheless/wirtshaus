import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const TABLES = [
  { name: "R1", capacity: 8, area: "Restaurant" },
  { name: "R3", capacity: 4, area: "Restaurant" },
  { name: "R5", capacity: 6, area: "Restaurant" },
  { name: "R6", capacity: 6, area: "Restaurant" },
  { name: "R7", capacity: 6, area: "Restaurant" },
  { name: "R8", capacity: 6, area: "Restaurant" },
  { name: "R9", capacity: 10, area: "Restaurant" },
  { name: "R10", capacity: 8, area: "Restaurant" },
  { name: "R11", capacity: 4, area: "Restaurant" },
];

async function main() {
  for (const table of TABLES) {
    await prisma.table.upsert({
      where: { name: table.name },
      update: table,
      create: table,
    });
  }

  const seedUsername = process.env.ADMIN_SEED_USERNAME ?? "admin";
  const seedPassword = process.env.ADMIN_SEED_PASSWORD ?? "admin123";

  const hashed = await bcrypt.hash(seedPassword, 12);

  await prisma.adminUser.upsert({
    where: { username: seedUsername },
    update: { password: hashed },
    create: { username: seedUsername, password: hashed },
  });

  console.log("Seed completed: tables + admin user");
}

main()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
