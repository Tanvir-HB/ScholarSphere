require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Course = require("./models/Course");
const Exam = require("./models/Exam");
const Note = require("./models/Notes");
const Coupon = require("./models/Coupon");

// HSC Physics 1st Paper chapters
const physicsDescription = `
পদার্থবিজ্ঞান প্রথম পত্র (একাদশ-দ্বাদশ শ্রেণী)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📚 কোর্সের বিষয়বস্তু (Syllabus Overview)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ অধ্যায় ১: ভৌত জগৎ ও পরিমাপ (Physical World and Measurement)
   • পদার্থবিজ্ঞানের পরিধি ও প্রকৃতি
   • পরিমাপের একক ও মাত্রা (SI units, Dimensional Analysis)
   • পরিমাপে ত্রুটি ও সঠিক পরিমাপ কৌশল
   • উল্লেখযোগ্য অঙ্ক (Significant Figures)

✅ অধ্যায় ২: ভেক্টর (Vectors)
   • স্কেলার ও ভেক্টর রাশি
   • ভেক্টরের যোগ ও বিয়োগ
   • ভেক্টরের উপাংশ বিভাজন
   • ডট গুণফল ও ক্রস গুণফল

✅ অধ্যায় ৩: গতিবিদ্যা (Dynamics)
   • সরণ, বেগ ও ত্বরণ
   • নিউটনের গতিসূত্র (Newton's Laws of Motion)
   • ঘর্ষণ (Friction) ও তার প্রকারভেদ
   • বৃত্তাকার গতি (Circular Motion)

✅ অধ্যায় ৪: কাজ, শক্তি ও ক্ষমতা (Work, Energy & Power)
   • কাজের সংজ্ঞা ও ধারণা
   • শক্তির সংরক্ষণ সূত্র
   • গতিশক্তি ও স্থিতিশক্তি
   • ক্ষমতা ও দক্ষতা

✅ অধ্যায় ৫: মহাকর্ষ (Gravitation)
   • মহাকর্ষ সূত্র (Newton's Law of Gravitation)
   • অভিকর্ষজ ত্বরণ (g)
   • কেপলারের সূত্রসমূহ
   • কৃত্রিম উপগ্রহ ও পলায়ন বেগ

✅ অধ্যায় ৬: পদার্থের গাঠনিক ধর্ম (Properties of Matter)
   • স্থিতিস্থাপকতা (Elasticity)
   • হুকের সূত্র ও ইয়ং গুণাঙ্ক
   • পৃষ্ঠটান (Surface Tension)
   • সান্দ্রতা (Viscosity) ও বার্নুলির সূত্র

✅ অধ্যায় ৭: পর্যায় গতি (Periodic Motion)
   • সরল স্পন্দন গতি (Simple Harmonic Motion)
   • সরল দোলক (Simple Pendulum)
   • স্প্রিং দোলক
   • অনুরণন (Resonance)

✅ অধ্যায় ৮: তরঙ্গ (Waves)
   • তরঙ্গের ধারণা ও প্রকারভেদ
   • শব্দ তরঙ্গ (Sound Waves)
   • ডপলার প্রভাব (Doppler Effect)
   • তরঙ্গের উপরিপাতন ও ব্যতিচার (Superposition & Interference)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 কোর্সটি কাদের জন্য?
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

• একাদশ-দ্বাদশ শ্রেণীর বিজ্ঞান বিভাগের শিক্ষার্থী
• HSC পরীক্ষার্থী যারা পদার্থবিজ্ঞানে A+ পেতে চান
• বিশ্ববিদ্যালয় ভর্তি পরীক্ষার (Engineering/Medical) প্রস্তুতি নিচ্ছেন
• জাতীয় বিজ্ঞান অলিম্পিয়াড (NSO) প্রতিযোগী

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🏆 ScholarSphere-এ পড়লে কী পাবে?
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📹 লাইভ-রেকর্ডেড ক্লাস — অনলাইনে যেকোনো সময়
📄 অধ্যায়ভিত্তিক PDF নোট — বিগত ১০ বছরের প্রশ্ন সহ
📝 অনলাইন MCQ পরীক্ষা — অটো-মার্কিং ও ব্যাখ্যা
💬 Q&A সাপোর্ট — শিক্ষকের সরাসরি উত্তর
🎯 অধ্যায়ভিত্তিক টেস্ট ও মডেল টেস্ট

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⭐ আমাদের শিক্ষার্থীদের ফলাফল (২০২৪-২৫)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✔ ৯৪% শিক্ষার্থী HSC-তে পদার্থবিজ্ঞানে A পেয়েছে
✔ ৭৮% শিক্ষার্থী বুয়েট, কুয়েট, চুয়েট সহ প্রকৌশল বিশ্ববিদ্যালয়ে ভর্তি হয়েছে
✔ মেডিক্যাল ভর্তিতে পদার্থবিজ্ঞানে তাদের গড় স্কোর ৯৩%

ভর্তি হোন আজই—আসন সীমিত!
`.trim();

const physicsVideoLink = "https://drive.google.com/file/d/1nt7DVV_-J-UTqSBhJihARBkaWEqX9jRm/view?usp=sharing";
const notePdfLink = "https://drive.google.com/file/d/1K3agIpcZc8XL31wYVNPeV03EYRWUT_9E/view?usp=sharing";

const physicsVideos = [
  { title: "অধ্যায় ১: ভৌত জগৎ ও পরিমাপ — পরিচিতি ও মাত্রা বিশ্লেষণ", url: physicsVideoLink, order: 1 },
  { title: "অধ্যায় ১: SI একক ও পরিমাপে ত্রুটি", url: physicsVideoLink, order: 2 },
  { title: "অধ্যায় ২: ভেক্টর — স্কেলার ও ভেক্টর রাশি, উপাংশ বিভাজন", url: physicsVideoLink, order: 3 },
  { title: "অধ্যায় ২: ভেক্টরের যোগ, বিয়োগ, ডট ও ক্রস গুণফল", url: physicsVideoLink, order: 4 },
  { title: "অধ্যায় ৩: গতিবিদ্যা — সরণ, বেগ ও ত্বরণ", url: physicsVideoLink, order: 5 },
  { title: "অধ্যায় ৩: নিউটনের তিনটি গতিসূত্র (সম্পূর্ণ আলোচনা)", url: physicsVideoLink, order: 6 },
  { title: "অধ্যায় ৩: ঘর্ষণ ও বৃত্তাকার গতি", url: physicsVideoLink, order: 7 },
  { title: "অধ্যায় ৪: কাজ, শক্তি ও ক্ষমতা — মূল ধারণা", url: physicsVideoLink, order: 8 },
  { title: "অধ্যায় ৪: শক্তির সংরক্ষণ সূত্র ও সমস্যাবলি", url: physicsVideoLink, order: 9 },
  { title: "অধ্যায় ৫: মহাকর্ষ সূত্র ও অভিকর্ষজ ত্বরণ", url: physicsVideoLink, order: 10 },
  { title: "অধ্যায় ৫: কেপলারের সূত্র, কৃত্রিম উপগ্রহ ও পলায়ন বেগ", url: physicsVideoLink, order: 11 },
  { title: "অধ্যায় ৬: স্থিতিস্থাপকতা, হুকের সূত্র ও ইয়ং গুণাঙ্ক", url: physicsVideoLink, order: 12 },
  { title: "অধ্যায় ৬: পৃষ্ঠটান, সান্দ্রতা ও বার্নুলির সূত্র", url: physicsVideoLink, order: 13 },
  { title: "অধ্যায় ৭: সরল স্পন্দন গতি (SHM) — সম্পূর্ণ আলোচনা", url: physicsVideoLink, order: 14 },
  { title: "অধ্যায় ৭: সরল দোলক ও স্প্রিং দোলক", url: physicsVideoLink, order: 15 },
  { title: "অধ্যায় ৮: তরঙ্গ — প্রকারভেদ ও শব্দ তরঙ্গ", url: physicsVideoLink, order: 16 },
  { title: "অধ্যায় ৮: ডপলার প্রভাব ও তরঙ্গের ব্যতিচার", url: physicsVideoLink, order: 17 },
  { title: "মডেল টেস্ট: HSC পদার্থবিজ্ঞান ১ম পত্র (সম্পূর্ণ সিলেবাস)", url: physicsVideoLink, order: 18 },
];

async function seedPhysicsCourse() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅ Connected to MongoDB");

    // Find or create teacher
    const password = await bcrypt.hash("1234", 10);
    const teacher = await User.findOneAndUpdate(
      { email: "tanvir@ss.com" },
      { $setOnInsert: { name: "MD. Tanvir Hossain Bhuiyan", email: "tanvir@ss.com", password, role: "teacher", userId: "teacher_tanvir_001", school: "Dept of ECE, RUET" } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    await User.updateOne({ email: "tanvir@ss.com" }, { $set: { role: "teacher" } });
    console.log("👨‍🏫 Teacher ready:", teacher.email);

    // Find admin for coupon creation
    const admin = await User.findOne({ role: "admin" });
    if (!admin) {
      console.log("⚠️  No admin found — coupon will be skipped. Add an admin first.");
    }

    // Create or update the Physics course
    let course = await Course.findOne({ title: "Physics - 1st Paper (HSC)" });
    if (!course) {
      course = new Course({
        title: "Physics - 1st Paper (HSC)",
        classType: "HSC",
        price: 3500,
        discountedPrice: 2499,
        overview: "HSC পদার্থবিজ্ঞান ১ম পত্রের সম্পূর্ণ কোর্স। ৮টি অধ্যায়ের ১৮টি ভিডিও লেকচার, PDF নোট, MCQ পরীক্ষা ও Q&A সাপোর্ট সহ।",
        description: physicsDescription,
        instructors: [teacher._id],
        facebookGroupVideos: physicsVideos,
        faq: [
          {
            question: "কোর্সটি কত দিনের জন্য অ্যাক্সেস পাবো?",
            answer: "আপনি একবার কোর্সে ভর্তি হলে সারাজীবনের জন্য অ্যাক্সেস পাবেন। যেকোনো সময় যেকোনো ডিভাইস থেকে ক্লাস করতে পারবেন।"
          },
          {
            question: "অনলাইনে না বুঝলে সরাসরি প্রশ্ন করতে পারবো?",
            answer: "অবশ্যই! Q&A সেকশনে যেকোনো প্রশ্ন পোস্ট করতে পারবেন। উদাহরণ সহ ছবিও আপলোড করতে পারবেন। আমাদের শিক্ষক ৪৮ ঘণ্টার মধ্যে উত্তর দেবেন।"
          },
          {
            question: "কোর্সের নোট কি PDF আকারে পাবো?",
            answer: "হ্যাঁ। প্রতিটি অধ্যায়ের ডিটেইলড নোট PDF আকারে পাওয়া যাবে। Notes সেকশন থেকে ডাউনলোড করা যাবে।"
          },
          {
            question: "HSC পরীক্ষার প্রস্তুতিতে এই কোর্স কতটা সহায়ক?",
            answer: "NCTB সিলেবাসের সাথে সম্পূর্ণ মিল রেখে কোর্সটি তৈরি করা হয়েছে। বিগত ১০ বছরের প্রশ্ন বিশ্লেষণ করে গুরুত্বপূর্ণ অধ্যায়গুলো বিস্তারিত আলোচনা করা হয়েছে।"
          },
          {
            question: "মোবাইলে ক্লাস করা যাবে?",
            answer: "হ্যাঁ। মোবাইল, ট্যাব বা কম্পিউটার — যেকোনো ডিভাইস থেকে ক্লাস করা সম্ভব।"
          }
        ]
      });
      await course.save();
      console.log("📚 Created course: Physics - 1st Paper (HSC) with", physicsVideos.length, "lectures");
    } else {
      // Update existing course
      course.description = physicsDescription;
      course.instructors = [teacher._id];
      course.facebookGroupVideos = physicsVideos;
      if (!course.faq || course.faq.length === 0) {
        course.faq = [
          { question: "কোর্সটি কত দিনের জন্য অ্যাক্সেস পাবো?", answer: "একবার ভর্তি হলে সারাজীবনের জন্য অ্যাক্সেস পাবেন।" },
          { question: "অনলাইনে না বুঝলে সরাসরি প্রশ্ন করতে পারবো?", answer: "অবশ্যই! Q&A সেকশনে যেকোনো প্রশ্ন করতে পারবেন।" }
        ];
      }
      await course.save();
      console.log("📚 Updated course: Physics - 1st Paper (HSC)");
    }

    // Notes
    let existingNote = await Note.findOne({ title: "পদার্থবিজ্ঞান ১ম পত্র — সম্পূর্ণ নোট (HSC)" });
    if (!existingNote) {
      const note = new Note({
        title: "পদার্থবিজ্ঞান ১ম পত্র — সম্পূর্ণ নোট (HSC)",
        content: "HSC পদার্থবিজ্ঞান ১ম পত্রের সম্পূর্ণ অধ্যায়ভিত্তিক নোট। অধ্যায় ১-৮: ভৌত জগৎ, ভেক্টর, গতিবিদ্যা, কাজ-শক্তি-ক্ষমতা, মহাকর্ষ, পদার্থের গাঠনিক ধর্ম, পর্যায় গতি ও তরঙ্গ। বিগত ১০ বছরের CQ ও MCQ প্রশ্নসহ।",
        fileUrl: notePdfLink,
        courseId: course._id,
        isGlobal: false,
        createdBy: teacher._id
      });
      await note.save();
      console.log("📄 Created note: Physics complete PDF");
    } else {
      existingNote.fileUrl = notePdfLink;
      existingNote.courseId = course._id;
      existingNote.isGlobal = false;
      await existingNote.save();
      console.log("📄 Updated note: Physics complete PDF");
    }

    // MCQ Exam
    const existingExam = await Exam.findOne({ title: "Physics 1st Paper: অধ্যায়ভিত্তিক MCQ পরীক্ষা" });
    if (!existingExam) {
      const exam = new Exam({
        title: "Physics 1st Paper: অধ্যায়ভিত্তিক MCQ পরীক্ষা",
        courseId: course._id,
        duration: 25,
        totalMarks: 10,
        passMarks: 6,
        questions: [
          {
            questionText: "কোনো বস্তুর উপর প্রযুক্ত নেট বল শূন্য হলে বস্তুটি —",
            options: ["অবশ্যই স্থির থাকবে", "অসীম ত্বরণে চলবে", "সমবেগে চলতে থাকবে বা স্থির থাকবে", "বৃত্তাকার পথে চলবে"],
            correctOption: 2, marks: 1
          },
          {
            questionText: "একটি বস্তু 20 m/s বেগে ছোড়া হলে এবং 4 s পরে স্থির হলে, ত্বরণ কত? (g = 10 m/s²)",
            options: ["-4 m/s²", "-5 m/s²", "5 m/s²", "10 m/s²"],
            correctOption: 1, marks: 1
          },
          {
            questionText: "সরল স্পন্দন গতিতে কোন বিন্দুতে বেগ সর্বোচ্চ?",
            options: ["সর্বোচ্চ সরণে", "সাম্যাবস্থানে", "পর্যায়কালের মাঝামাঝি", "সর্বনিম্ন সরণে"],
            correctOption: 1, marks: 1
          },
          {
            questionText: "কেপলারের তৃতীয় সূত্র অনুযায়ী, গ্রহের পর্যায়কাল T এবং কক্ষপথের সেমি-মেজর অক্ষ a এর মধ্যে সম্পর্ক কী?",
            options: ["T ∝ a", "T² ∝ a³", "T³ ∝ a²", "T ∝ a²"],
            correctOption: 1, marks: 1
          },
          {
            questionText: "ইয়ং গুণাঙ্কের SI একক কী?",
            options: ["N", "Pa (N/m²)", "N/m", "J"],
            correctOption: 1, marks: 1
          },
          {
            questionText: "ডপলার প্রভাব সংক্রান্ত কোনটি সঠিক?",
            options: [
              "উৎস দর্শকের দিকে এগিয়ে আসলে কম্পাঙ্ক কমে",
              "উৎস দর্শক থেকে দূরে সরলে কম্পাঙ্ক বাড়ে",
              "উৎস দর্শকের দিকে এগিয়ে আসলে কম্পাঙ্ক বাড়ে",
              "উৎস স্থির থাকলেই ডপলার প্রভাব ঘটে"
            ],
            correctOption: 2, marks: 1
          },
          {
            questionText: "g = GM/R² সূত্রে M ও R দ্বিগুণ হলে g এর মান কত হবে?",
            options: ["অর্ধেক", "দ্বিগুণ", "চারগুণ", "১/৪ গুণ"],
            correctOption: 0, marks: 1
          },
          {
            questionText: "পৃষ্ঠটানের SI একক কী?",
            options: ["N/m²", "N/m", "J/m", "Pa"],
            correctOption: 1, marks: 1
          },
          {
            questionText: "দুটি ভেক্টর A এবং B পরস্পর লম্ব (90°) হলে তাদের ডট গুণফল কত?",
            options: ["|A||B|", "1", "0", "-|A||B|"],
            correctOption: 2, marks: 1
          },
          {
            questionText: "একটি বস্তুর ভর m এবং বেগ v হলে গতিশক্তি কত?",
            options: ["mv", "mv²", "½mv²", "2mv²"],
            correctOption: 2, marks: 1
          }
        ],
        isActive: true
      });
      await exam.save();
      console.log("📝 Created exam: Physics MCQ (10 questions)");
    } else {
      console.log("📝 Exam already exists");
    }

    // Coupon: 80OFF
    if (admin) {
      const existing80OFF = await Coupon.findOne({ code: "80OFF" });
      if (!existing80OFF) {
        const coupon = new Coupon({
          code: "80OFF",
          discountPercentage: 80,
          validUntil: new Date("2027-12-31"),
          courseIds: [],  // applies to all courses
          createdBy: admin._id
        });
        await coupon.save();
        console.log("🎟️  Created coupon: 80OFF (80% off, valid until 2027-12-31)");
      } else {
        console.log("🎟️  Coupon 80OFF already exists");
      }
    }

    console.log("\n✅ Physics 1st Paper (HSC) setup complete!");
    console.log("   📚 18 video lectures added");
    console.log("   📄 Chapter-wise PDF notes");
    console.log("   📝 10-question MCQ exam");
    console.log("   🎟️  Coupon 80OFF seeded");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding error:", err);
    process.exit(1);
  }
}

seedPhysicsCourse();
