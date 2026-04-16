import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
async function main() {
  console.log("🌱 Seeding...");

  const hash = (pw: string) => bcrypt.hash(pw, 10);

  const [burak, ahmet, selin] = await Promise.all([
    prisma.user.upsert({
      where: { firstName_lastName: { firstName: "Burak", lastName: "Yilmaz" } },
      update: {},
      create: {
        firstName: "Burak", lastName: "Yilmaz",
        passwordHash: await hash("password123"),
        avatar: "https://api.dicebear.com/8.x/adventurer/svg?seed=Burak&backgroundColor=b6e3f4",
      },
    }),
    prisma.user.upsert({
      where: { firstName_lastName: { firstName: "Ahmet", lastName: "Kaya" } },
      update: {},
      create: {
        firstName: "Ahmet", lastName: "Kaya",
        passwordHash: await hash("password123"),
        avatar: "https://api.dicebear.com/8.x/adventurer/svg?seed=Ahmet&backgroundColor=c0aede",
      },
    }),
    prisma.user.upsert({
      where: { firstName_lastName: { firstName: "Selin", lastName: "Demir" } },
      update: {},
      create: {
        firstName: "Selin", lastName: "Demir",
        passwordHash: await hash("password123"),
        avatar: "https://api.dicebear.com/8.x/adventurer/svg?seed=Selin&backgroundColor=ffd5dc",
      },
    }),
  ]);

  const needs = await Promise.all([
    prisma.need.upsert({ where: { id: "need-001" }, update: {}, create: { id: "need-001", title: "Buy milk", createdById: burak.id } }),
    prisma.need.upsert({ where: { id: "need-002" }, update: {}, create: { id: "need-002", title: "Take out trash bags", createdById: ahmet.id } }),
    prisma.need.upsert({ where: { id: "need-003" }, update: {}, create: { id: "need-003", title: "Clean the bathroom", createdById: burak.id } }),
    prisma.need.upsert({ where: { id: "need-004" }, update: {}, create: { id: "need-004", title: "Pay electricity bill", createdById: selin.id } }),
    prisma.need.upsert({ where: { id: "need-005" }, update: {}, create: { id: "need-005", title: "Buy dish soap", createdById: ahmet.id } }),
  ]);

  await prisma.needCompletion.upsert({
    where: { needId: needs[1].id },
    update: {},
    create: { needId: needs[1].id, completedById: burak.id },
  });

  await prisma.needCompletion.upsert({
    where: { needId: needs[2].id },
    update: {},
    create: { needId: needs[2].id, completedById: selin.id },
  });

  console.log("✅ Seeded! Login: Burak / password123 | Ahmet / password123 | Selin / password123");
}

main().catch(console.error).finally(() => prisma.$disconnect());
