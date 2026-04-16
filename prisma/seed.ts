/**
 * Seed script — creates 3 roommates and sample needs.
 * Run: npx ts-node prisma/seed.ts
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const AVATAR_BASE = "https://api.dicebear.com/8.x/adventurer/svg?seed=";

async function main() {
  console.log("🌱 Seeding database...");

  // Create 3 roommates
  const users = await Promise.all([
    prisma.user.upsert({
      where: { firstName_lastName: { firstName: "Burak", lastName: "Yilmaz" } },
      update: {},
      create: {
        firstName: "Burak",
        lastName: "Yilmaz",
        passwordHash: await bcrypt.hash("password123", 10),
        avatar: `${AVATAR_BASE}Burak`,
      },
    }),
    prisma.user.upsert({
      where: { firstName_lastName: { firstName: "Ahmet", lastName: "Kaya" } },
      update: {},
      create: {
        firstName: "Ahmet",
        lastName: "Kaya",
        passwordHash: await bcrypt.hash("password123", 10),
        avatar: `${AVATAR_BASE}Ahmet`,
      },
    }),
    prisma.user.upsert({
      where: { firstName_lastName: { firstName: "Selin", lastName: "Demir" } },
      update: {},
      create: {
        firstName: "Selin",
        lastName: "Demir",
        passwordHash: await bcrypt.hash("password123", 10),
        avatar: `${AVATAR_BASE}Selin`,
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create some needs
  const needs = await Promise.all([
    prisma.need.create({
      data: { title: "Buy milk", createdById: users[0].id },
    }),
    prisma.need.create({
      data: { title: "Take out trash bags", createdById: users[1].id },
    }),
    prisma.need.create({
      data: { title: "Clean the bathroom", createdById: users[0].id },
    }),
    prisma.need.create({
      data: { title: "Pay electricity bill", createdById: users[2].id },
    }),
    prisma.need.create({
      data: { title: "Buy dish soap", createdById: users[1].id },
    }),
  ]);

  console.log(`✅ Created ${needs.length} needs`);

  // Complete 2 of them
  await prisma.needCompletion.create({
    data: { needId: needs[1].id, completedById: users[0].id },
  });

  await prisma.needCompletion.create({
    data: { needId: needs[2].id, completedById: users[2].id },
  });

  console.log("✅ Completed 2 needs");
  console.log("\n🏠 Seed complete! Login credentials:");
  console.log("   Burak / password123");
  console.log("   Ahmet / password123");
  console.log("   Selin / password123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
