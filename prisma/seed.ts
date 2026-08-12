import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const users = [
  {
    name: "Portal Admin",
    email: "admin@hygienicwastemanagement.com",
    password: "admin123",
    role: "ADMIN",
    department: "Management",
  },
  {
    name: "Sara Marketing",
    email: "marketing@hygienicwastemanagement.com",
    password: "market123",
    role: "MARKETING",
    department: "Marketing",
  },
  {
    name: "Ali Operations",
    email: "ops@hygienicwastemanagement.com",
    password: "ops12345",
    role: "OPERATIONS",
    department: "Operations",
  },
  {
    name: "Fatima Finance",
    email: "finance@hygienicwastemanagement.com",
    password: "finance123",
    role: "FINANCE",
    department: "Finance",
  },
  {
    name: "Hassan Bid Lead",
    email: "bids@hygienicwastemanagement.com",
    password: "bids1234",
    role: "BID_TEAM",
    department: "Business Development",
  },
];

async function main() {
  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, 10);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        passwordHash,
        role: u.role,
        department: u.department,
        active: true,
      },
      create: {
        name: u.name,
        email: u.email,
        passwordHash,
        role: u.role,
        department: u.department,
      },
    });
  }

  console.log("Seeded demo users:");
  for (const u of users) {
    console.log(`  ${u.role.padEnd(12)} ${u.email} / ${u.password}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
