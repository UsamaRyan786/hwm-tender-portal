import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/hwm_tender_portal";

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    passwordHash: String,
    role: String,
    department: String,
    jobTitle: String,
    phone: String,
    managerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    active: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    phoneVerified: { type: Boolean, default: false },
    employmentType: { type: String, default: "FULL_TIME" },
    joinDate: Date,
    basicSalary: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    deductionsFixed: { type: Number, default: 0 },
    payCurrency: { type: String, default: "PKR" },
    bankName: String,
    bankAccountLast4: String,
  },
  { timestamps: true },
);

const ProjectSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    client: String,
    location: String,
    status: String,
    startDate: Date,
    endDate: Date,
    budget: Number,
    currency: String,
    managerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    memberIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    linkedTenderNo: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    notes: String,
  },
  { timestamps: true },
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Project =
  mongoose.models.Project || mongoose.model("Project", ProjectSchema);

async function upsertUser(data) {
  return User.findOneAndUpdate(
    { email: data.email },
    { $set: data },
    { upsert: true, new: true },
  );
}

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected:", MONGODB_URI);

  const admin = await upsertUser({
    name: "Portal Admin",
    email: "admin@hygienicwastemanagement.com",
    passwordHash: await bcrypt.hash("admin123", 10),
    role: "ADMIN",
    department: "Management",
    jobTitle: "Administrator",
    phone: "+923092914489",
    managerId: null,
    active: true,
    mustChangePassword: false,
    employmentType: "FULL_TIME",
    joinDate: new Date("2024-01-01"),
    basicSalary: 180000,
    allowances: 25000,
    deductionsFixed: 5000,
    payCurrency: "PKR",
    bankName: "HBL",
    bankAccountLast4: "4489",
  });

  const marketing = await upsertUser({
    name: "Sara Marketing",
    email: "marketing@hygienicwastemanagement.com",
    passwordHash: await bcrypt.hash("market123", 10),
    role: "MARKETING",
    department: "Marketing",
    jobTitle: "Marketing Manager",
    phone: "+923001111111",
    managerId: admin._id,
    active: true,
    mustChangePassword: false,
    employmentType: "FULL_TIME",
    joinDate: new Date("2024-03-01"),
    basicSalary: 120000,
    allowances: 15000,
    deductionsFixed: 3000,
    payCurrency: "PKR",
    bankName: "Meezan",
    bankAccountLast4: "1111",
  });

  const ops = await upsertUser({
    name: "Ali Operations",
    email: "ops@hygienicwastemanagement.com",
    passwordHash: await bcrypt.hash("ops12345", 10),
    role: "OPERATIONS",
    department: "Operations",
    jobTitle: "Operations Lead",
    phone: "+923002222222",
    managerId: admin._id,
    active: true,
    mustChangePassword: false,
    employmentType: "FULL_TIME",
    joinDate: new Date("2024-02-15"),
    basicSalary: 110000,
    allowances: 20000,
    deductionsFixed: 2500,
    payCurrency: "PKR",
    bankName: "UBL",
    bankAccountLast4: "2222",
  });

  await upsertUser({
    name: "Fatima Finance",
    email: "finance@hygienicwastemanagement.com",
    passwordHash: await bcrypt.hash("finance123", 10),
    role: "FINANCE",
    department: "Finance",
    jobTitle: "Finance Officer",
    phone: "+923003333333",
    managerId: admin._id,
    active: true,
    mustChangePassword: false,
    employmentType: "FULL_TIME",
    joinDate: new Date("2024-04-01"),
    basicSalary: 100000,
    allowances: 12000,
    deductionsFixed: 2000,
    payCurrency: "PKR",
    bankName: "Allied",
    bankAccountLast4: "3333",
  });

  await upsertUser({
    name: "Hassan Bid Lead",
    email: "bids@hygienicwastemanagement.com",
    passwordHash: await bcrypt.hash("bids1234", 10),
    role: "BID_TEAM",
    department: "Business Development",
    jobTitle: "Bid Specialist",
    phone: "+923004444444",
    managerId: marketing._id,
    active: true,
    mustChangePassword: false,
    employmentType: "FULL_TIME",
    joinDate: new Date("2024-05-01"),
    basicSalary: 85000,
    allowances: 10000,
    deductionsFixed: 1500,
    payCurrency: "PKR",
    bankName: "JazzCash Bank",
    bankAccountLast4: "4444",
  });

  await Project.findOneAndUpdate(
    { name: "Garden Town Waste Collection Pilot" },
    {
      $set: {
        description:
          "Residential waste pickup and recycling awareness for Garden Town, Lahore.",
        client: "Housing Society / Private",
        location: "Garden Town, Lahore",
        status: "ACTIVE",
        startDate: new Date("2026-01-01"),
        endDate: new Date("2026-12-31"),
        budget: 2500000,
        currency: "PKR",
        managerId: ops._id,
        memberIds: [ops._id, marketing._id],
        linkedTenderNo: "",
        createdBy: admin._id,
        notes: "Seed demo project for Hygienic Waste Management.",
      },
    },
    { upsert: true, new: true },
  );

  const count = await User.countDocuments();
  const projects = await Project.countDocuments();
  console.log(`Database hwm_tender_portal ready.`);
  console.log(`Users: ${count}`);
  console.log(`Projects: ${projects}`);
  console.log("Demo logins:");
  console.log("  admin@hygienicwastemanagement.com / admin123");
  console.log("  marketing@hygienicwastemanagement.com / market123");
  console.log("  ops@hygienicwastemanagement.com / ops12345");
  console.log("  finance@hygienicwastemanagement.com / finance123");
  console.log("  bids@hygienicwastemanagement.com / bids1234");

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
