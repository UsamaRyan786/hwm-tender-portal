import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminHash = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@hygienicwastemanagement.com" },
    update: {
      name: "Portal Admin",
      passwordHash: adminHash,
      role: "ADMIN",
      department: "Management",
      jobTitle: "Administrator",
      managerId: null,
      active: true,
    },
    create: {
      name: "Portal Admin",
      email: "admin@hygienicwastemanagement.com",
      passwordHash: adminHash,
      role: "ADMIN",
      department: "Management",
      jobTitle: "Administrator",
    },
  });

  const staff = [
    {
      name: "Sara Marketing",
      email: "marketing@hygienicwastemanagement.com",
      password: "market123",
      role: "MARKETING",
      department: "Marketing",
      jobTitle: "Marketing Manager",
    },
    {
      name: "Ali Operations",
      email: "ops@hygienicwastemanagement.com",
      password: "ops12345",
      role: "OPERATIONS",
      department: "Operations",
      jobTitle: "Operations Lead",
    },
    {
      name: "Fatima Finance",
      email: "finance@hygienicwastemanagement.com",
      password: "finance123",
      role: "FINANCE",
      department: "Finance",
      jobTitle: "Finance Officer",
    },
    {
      name: "Hassan Bid Lead",
      email: "bids@hygienicwastemanagement.com",
      password: "bids1234",
      role: "BID_TEAM",
      department: "Business Development",
      jobTitle: "Bid Specialist",
    },
  ];

  for (const u of staff) {
    const passwordHash = await bcrypt.hash(u.password, 10);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        passwordHash,
        role: u.role,
        department: u.department,
        jobTitle: u.jobTitle,
        managerId: admin.id,
        active: true,
      },
      create: {
        name: u.name,
        email: u.email,
        passwordHash,
        role: u.role,
        department: u.department,
        jobTitle: u.jobTitle,
        managerId: admin.id,
      },
    });
  }

  // Bid specialist reports to Marketing manager in demo hierarchy
  const marketing = await prisma.user.findUnique({
    where: { email: "marketing@hygienicwastemanagement.com" },
  });
  if (marketing) {
    await prisma.user.update({
      where: { email: "bids@hygienicwastemanagement.com" },
      data: { managerId: marketing.id },
    });
  }

  console.log("Seeded hierarchy:");
  console.log("  ADMIN -> Marketing, Operations, Finance");
  console.log("  Marketing -> Bid Team");
  console.log("  admin@hygienicwastemanagement.com / admin123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
