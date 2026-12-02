require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Doctor = require("./models/Doctor");
const Department = require("./models/Department");

const departments = [
  { name: "Cardiology", description: "Heart and cardiovascular system diseases" },
  { name: "Neurology", description: "Brain, spinal cord and nervous system disorders" },
  { name: "Orthopedics", description: "Bones, joints, muscles and ligaments" },
  { name: "Pediatrics", description: "Medical care for infants, children and adolescents" },
  { name: "Dermatology", description: "Skin, hair and nail conditions" },
  { name: "Gynecology", description: "Female reproductive health and obstetrics" },
  { name: "ENT", description: "Ear, nose and throat disorders" },
  { name: "General Medicine", description: "General health and internal medicine" },
  { name: "Psychiatry", description: "Mental health and behavioral disorders" },
  { name: "Oncology", description: "Cancer diagnosis and treatment" },
  { name: "Ophthalmology", description: "Eye diseases and vision care" },
  { name: "Urology", description: "Urinary tract and male reproductive system" },
  { name: "Gastroenterology", description: "Digestive system and gastrointestinal disorders" },
  { name: "Pulmonology", description: "Lungs and respiratory system diseases" },
  { name: "Endocrinology", description: "Hormonal and metabolic disorders" },
  { name: "Nephrology", description: "Kidney diseases and disorders" },
  { name: "Rheumatology", description: "Arthritis and autoimmune diseases" },
  { name: "Hematology", description: "Blood disorders and diseases" },
  { name: "Radiology", description: "Medical imaging and diagnostics" },
  { name: "Anesthesiology", description: "Anesthesia and pain management" },
];

const doctorsData = [
  // Cardiology
  { name: "Dr. Arjun Sharma", email: "arjun.sharma@hospital.com", specialization: "Cardiology", qualification: "MD, DM Cardiology", experience: 15, consultationFee: 800, gender: "Male", age: 45, department: "Cardiology", availability: { days: ["Monday", "Wednesday", "Friday"], startTime: "09:00", endTime: "17:00" } },
  { name: "Dr. Priya Mehta", email: "priya.mehta@hospital.com", specialization: "Interventional Cardiology", qualification: "MD, DM Cardiology", experience: 12, consultationFee: 900, gender: "Female", age: 42, department: "Cardiology", availability: { days: ["Tuesday", "Thursday", "Saturday"], startTime: "10:00", endTime: "16:00" } },

  // Neurology
  { name: "Dr. Rajesh Kumar", email: "rajesh.kumar@hospital.com", specialization: "Neurology", qualification: "MD, DM Neurology", experience: 18, consultationFee: 1000, gender: "Male", age: 50, department: "Neurology", availability: { days: ["Monday", "Tuesday", "Thursday"], startTime: "09:00", endTime: "15:00" } },
  { name: "Dr. Sneha Patel", email: "sneha.patel@hospital.com", specialization: "Pediatric Neurology", qualification: "MD, DM Neurology", experience: 10, consultationFee: 850, gender: "Female", age: 38, department: "Neurology", availability: { days: ["Wednesday", "Friday", "Saturday"], startTime: "10:00", endTime: "17:00" } },

  // Orthopedics
  { name: "Dr. Vikram Singh", email: "vikram.singh@hospital.com", specialization: "Orthopedics", qualification: "MS Orthopedics", experience: 14, consultationFee: 700, gender: "Male", age: 44, department: "Orthopedics", availability: { days: ["Monday", "Wednesday", "Friday"], startTime: "08:00", endTime: "14:00" } },
  { name: "Dr. Anita Desai", email: "anita.desai@hospital.com", specialization: "Joint Replacement Surgery", qualification: "MS Orthopedics, Fellowship", experience: 16, consultationFee: 1000, gender: "Female", age: 46, department: "Orthopedics", availability: { days: ["Tuesday", "Thursday"], startTime: "09:00", endTime: "16:00" } },

  // Pediatrics
  { name: "Dr. Kavita Nair", email: "kavita.nair@hospital.com", specialization: "Pediatrics", qualification: "MD Pediatrics", experience: 11, consultationFee: 600, gender: "Female", age: 39, department: "Pediatrics", availability: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], startTime: "09:00", endTime: "13:00" } },
  { name: "Dr. Suresh Rao", email: "suresh.rao@hospital.com", specialization: "Neonatology", qualification: "MD Pediatrics, Fellowship Neonatology", experience: 13, consultationFee: 750, gender: "Male", age: 43, department: "Pediatrics", availability: { days: ["Monday", "Wednesday", "Friday"], startTime: "14:00", endTime: "18:00" } },

  // Dermatology
  { name: "Dr. Pooja Gupta", email: "pooja.gupta@hospital.com", specialization: "Dermatology", qualification: "MD Dermatology", experience: 9, consultationFee: 650, gender: "Female", age: 36, department: "Dermatology", availability: { days: ["Tuesday", "Thursday", "Saturday"], startTime: "10:00", endTime: "17:00" } },
  { name: "Dr. Amit Joshi", email: "amit.joshi@hospital.com", specialization: "Cosmetic Dermatology", qualification: "MD Dermatology, Fellowship", experience: 8, consultationFee: 800, gender: "Male", age: 35, department: "Dermatology", availability: { days: ["Monday", "Wednesday", "Friday"], startTime: "11:00", endTime: "18:00" } },

  // Gynecology
  { name: "Dr. Meena Iyer", email: "meena.iyer@hospital.com", specialization: "Gynecology & Obstetrics", qualification: "MD, MS Gynecology", experience: 17, consultationFee: 800, gender: "Female", age: 47, department: "Gynecology", availability: { days: ["Monday", "Tuesday", "Thursday", "Friday"], startTime: "09:00", endTime: "15:00" } },
  { name: "Dr. Sunita Verma", email: "sunita.verma@hospital.com", specialization: "Reproductive Medicine", qualification: "MD Gynecology, Fellowship IVF", experience: 12, consultationFee: 1000, gender: "Female", age: 41, department: "Gynecology", availability: { days: ["Wednesday", "Saturday"], startTime: "10:00", endTime: "16:00" } },

  // ENT
  { name: "Dr. Ravi Shankar", email: "ravi.shankar@hospital.com", specialization: "ENT", qualification: "MS ENT", experience: 10, consultationFee: 600, gender: "Male", age: 40, department: "ENT", availability: { days: ["Monday", "Wednesday", "Friday"], startTime: "09:00", endTime: "14:00" } },
  { name: "Dr. Deepa Krishnan", email: "deepa.krishnan@hospital.com", specialization: "Otolaryngology", qualification: "MS ENT, Fellowship", experience: 8, consultationFee: 650, gender: "Female", age: 37, department: "ENT", availability: { days: ["Tuesday", "Thursday", "Saturday"], startTime: "10:00", endTime: "16:00" } },

  // General Medicine
  { name: "Dr. Mohan Das", email: "mohan.das@hospital.com", specialization: "General Medicine", qualification: "MD General Medicine", experience: 20, consultationFee: 500, gender: "Male", age: 52, department: "General Medicine", availability: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], startTime: "08:00", endTime: "14:00" } },
  { name: "Dr. Lakshmi Reddy", email: "lakshmi.reddy@hospital.com", specialization: "Internal Medicine", qualification: "MD Internal Medicine", experience: 14, consultationFee: 550, gender: "Female", age: 44, department: "General Medicine", availability: { days: ["Monday", "Wednesday", "Friday", "Saturday"], startTime: "14:00", endTime: "19:00" } },

  // Psychiatry
  { name: "Dr. Anil Kapoor", email: "anil.kapoor@hospital.com", specialization: "Psychiatry", qualification: "MD Psychiatry", experience: 13, consultationFee: 900, gender: "Male", age: 43, department: "Psychiatry", availability: { days: ["Tuesday", "Thursday"], startTime: "10:00", endTime: "17:00" } },
  { name: "Dr. Nisha Malhotra", email: "nisha.malhotra@hospital.com", specialization: "Child Psychiatry", qualification: "MD Psychiatry, Fellowship", experience: 9, consultationFee: 850, gender: "Female", age: 38, department: "Psychiatry", availability: { days: ["Monday", "Wednesday", "Friday"], startTime: "11:00", endTime: "17:00" } },

  // Oncology
  { name: "Dr. Sunil Bose", email: "sunil.bose@hospital.com", specialization: "Medical Oncology", qualification: "MD, DM Oncology", experience: 16, consultationFee: 1200, gender: "Male", age: 48, department: "Oncology", availability: { days: ["Monday", "Tuesday", "Thursday"], startTime: "09:00", endTime: "15:00" } },
  { name: "Dr. Rekha Pillai", email: "rekha.pillai@hospital.com", specialization: "Surgical Oncology", qualification: "MS Surgery, MCh Oncology", experience: 14, consultationFee: 1100, gender: "Female", age: 45, department: "Oncology", availability: { days: ["Wednesday", "Friday", "Saturday"], startTime: "10:00", endTime: "16:00" } },

  // Ophthalmology
  { name: "Dr. Kiran Shah", email: "kiran.shah@hospital.com", specialization: "Ophthalmology", qualification: "MS Ophthalmology", experience: 11, consultationFee: 700, gender: "Male", age: 41, department: "Ophthalmology", availability: { days: ["Monday", "Wednesday", "Friday"], startTime: "09:00", endTime: "14:00" } },
  { name: "Dr. Anjali Tiwari", email: "anjali.tiwari@hospital.com", specialization: "Retina & Vitreous", qualification: "MS Ophthalmology, Fellowship Retina", experience: 10, consultationFee: 800, gender: "Female", age: 39, department: "Ophthalmology", availability: { days: ["Tuesday", "Thursday", "Saturday"], startTime: "10:00", endTime: "16:00" } },

  // Urology
  { name: "Dr. Prakash Menon", email: "prakash.menon@hospital.com", specialization: "Urology", qualification: "MS Surgery, MCh Urology", experience: 15, consultationFee: 900, gender: "Male", age: 46, department: "Urology", availability: { days: ["Monday", "Tuesday", "Thursday"], startTime: "09:00", endTime: "15:00" } },

  // Gastroenterology
  { name: "Dr. Harish Chandra", email: "harish.chandra@hospital.com", specialization: "Gastroenterology", qualification: "MD, DM Gastroenterology", experience: 13, consultationFee: 950, gender: "Male", age: 44, department: "Gastroenterology", availability: { days: ["Monday", "Wednesday", "Friday"], startTime: "10:00", endTime: "16:00" } },
  { name: "Dr. Shalini Agarwal", email: "shalini.agarwal@hospital.com", specialization: "Hepatology", qualification: "MD, DM Gastroenterology", experience: 11, consultationFee: 900, gender: "Female", age: 40, department: "Gastroenterology", availability: { days: ["Tuesday", "Thursday", "Saturday"], startTime: "09:00", endTime: "15:00" } },

  // Pulmonology
  { name: "Dr. Ramesh Nambiar", email: "ramesh.nambiar@hospital.com", specialization: "Pulmonology", qualification: "MD, DM Pulmonology", experience: 12, consultationFee: 800, gender: "Male", age: 43, department: "Pulmonology", availability: { days: ["Monday", "Tuesday", "Friday"], startTime: "09:00", endTime: "15:00" } },

  // Endocrinology
  { name: "Dr. Geeta Saxena", email: "geeta.saxena@hospital.com", specialization: "Endocrinology & Diabetes", qualification: "MD, DM Endocrinology", experience: 14, consultationFee: 850, gender: "Female", age: 44, department: "Endocrinology", availability: { days: ["Monday", "Wednesday", "Thursday"], startTime: "10:00", endTime: "16:00" } },

  // Nephrology
  { name: "Dr. Vinod Mathur", email: "vinod.mathur@hospital.com", specialization: "Nephrology", qualification: "MD, DM Nephrology", experience: 16, consultationFee: 950, gender: "Male", age: 47, department: "Nephrology", availability: { days: ["Tuesday", "Thursday", "Saturday"], startTime: "09:00", endTime: "15:00" } },

  // Rheumatology
  { name: "Dr. Padma Venkat", email: "padma.venkat@hospital.com", specialization: "Rheumatology", qualification: "MD, DM Rheumatology", experience: 10, consultationFee: 800, gender: "Female", age: 40, department: "Rheumatology", availability: { days: ["Monday", "Wednesday", "Friday"], startTime: "10:00", endTime: "16:00" } },

  // Hematology
  { name: "Dr. Ashok Trivedi", email: "ashok.trivedi@hospital.com", specialization: "Hematology", qualification: "MD, DM Hematology", experience: 13, consultationFee: 900, gender: "Male", age: 44, department: "Hematology", availability: { days: ["Tuesday", "Thursday"], startTime: "09:00", endTime: "15:00" } },

  // Radiology
  { name: "Dr. Sanjay Kulkarni", email: "sanjay.kulkarni@hospital.com", specialization: "Radiology & Imaging", qualification: "MD Radiology", experience: 12, consultationFee: 700, gender: "Male", age: 42, department: "Radiology", availability: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], startTime: "08:00", endTime: "14:00" } },

  // Anesthesiology
  { name: "Dr. Nalini Bhat", email: "nalini.bhat@hospital.com", specialization: "Anesthesiology & Pain Management", qualification: "MD Anesthesiology", experience: 11, consultationFee: 750, gender: "Female", age: 41, department: "Anesthesiology", availability: { days: ["Monday", "Wednesday", "Friday"], startTime: "09:00", endTime: "15:00" } },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing doctors and departments
    await Doctor.deleteMany({});
    await Department.deleteMany({});
    await User.deleteMany({ role: "doctor" });
    console.log("🗑️  Cleared existing doctors and departments");

    // Create departments
    const createdDepts = {};
    for (const dept of departments) {
      const d = await Department.create(dept);
      createdDepts[dept.name] = d._id;
    }
    console.log(`✅ Created ${departments.length} departments`);

    // Create doctors
    const password = await bcrypt.hash("doctor123", 10);
    let count = 0;
    for (const doc of doctorsData) {
      const user = await User.create({
        name: doc.name,
        email: doc.email,
        password,
        role: "doctor",
        phone: `98${Math.floor(10000000 + Math.random() * 90000000)}`,
      });
      await Doctor.create({
        userId: user._id,
        specialization: doc.specialization,
        qualification: doc.qualification,
        experience: doc.experience,
        consultationFee: doc.consultationFee,
        gender: doc.gender,
        age: doc.age,
        department: createdDepts[doc.department],
        availability: doc.availability,
        status: "active",
      });
      count++;
    }
    console.log(`✅ Created ${count} doctors`);
    console.log("\n🎉 Seed complete!");
    console.log("📌 All doctor passwords: doctor123");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  }
};

seed();
