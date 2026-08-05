const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@hms.com" },
    update: {},
    create: {
      name: "System Admin",
      email: "admin@hms.com",
      password,
      role: "ADMIN",
    },
  });

  // Add, remove, or edit doctors in this list — as many as you want.
  const doctorsData = [
    { name: "Dr. Sarah Chen", email: "doctor1@hms.com", specialty: "Cardiology", licenseNo: "MD-10293", feePerVisit: 75 },
    { name: "Dr. Ahmed Raza", email: "doctor2@hms.com", specialty: "Dermatology", licenseNo: "MD-10294", feePerVisit: 60 },
    { name: "Dr. Ayesha Khan", email: "doctor3@hms.com", specialty: "Pediatrics", licenseNo: "MD-10295", feePerVisit: 50 },
    { name: "Dr. Bilal Hussain", email: "doctor4@hms.com", specialty: "Orthopedics", licenseNo: "MD-10296", feePerVisit: 80 },
    { name: "Dr. Fatima Malik", email: "doctor5@hms.com", specialty: "Gynecology", licenseNo: "MD-10297", feePerVisit: 70 },
    { name: "Dr. Usman Tariq", email: "doctor6@hms.com", specialty: "Neurology", licenseNo: "MD-10298", feePerVisit: 90 },
    { name: "Dr. Sana Aslam", email: "doctor7@hms.com", specialty: "ENT", licenseNo: "MD-10299", feePerVisit: 55 },
    { name: "Dr. Hamza Sheikh", email: "doctor8@hms.com", specialty: "General Physician", licenseNo: "MD-10300", feePerVisit: 40 },
  ];

  const doctors = [];
  for (const d of doctorsData) {
    const doc = await prisma.user.upsert({
      where: { email: d.email },
      update: {},
      create: { ...d, password, role: "DOCTOR" },
    });
    doctors.push(doc.email);
  }

  const patient = await prisma.user.upsert({
    where: { email: "patient@hms.com" },
    update: {},
    create: {
      name: "John Doe",
      email: "patient@hms.com",
      password,
      role: "PATIENT",
      dateOfBirth: "1990-05-14",
      bloodGroup: "O+",
    },
  });

  console.log("Seeded:", { admin: admin.email, doctors, patient: patient.email });
  console.log("All demo accounts use password: password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });