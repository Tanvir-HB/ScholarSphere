require("dotenv").config();
const mongoose = require("mongoose");
const Course = require("./models/Course");
const Exam = require("./models/Exam");

const chemExams = [
  {
    title: "রসায়ন ১ম পত্র — অধ্যায় ১: ল্যাবরেটরির নিরাপদ ব্যবহার MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "মোলার ভর (Molar mass) কীভাবে পাওয়া যায়?", options: ["পরমাণু সংখ্যা × 6.023×10²³", "আণবিক ভর ÷ 6.023×10²³", "আণবিক ভরকে গ্রামে প্রকাশ করে", "পরমাণু সংখ্যা ÷ আয়তন"], correctOption: 2, marks: 1 },
      { questionText: "1 মোল পদার্থে কতটি কণা থাকে?", options: ["6.023 × 10²²", "6.023 × 10²³", "6.023 × 10²⁴", "3.0 × 10²³"], correctOption: 1, marks: 1 },
      { questionText: "মোলার ঘনমাত্রার একক কোনটি?", options: ["g/L", "mol/L", "g/mol", "mol/g"], correctOption: 1, marks: 1 },
      { questionText: "পল বুঙ্গি ব্যালান্স কী পরিমাপ করে?", options: ["আয়তন", "চাপ", "ভর", "তাপমাত্রা"], correctOption: 2, marks: 1 },
      { questionText: "ল্যাবরেটরিতে অ্যাসিড ঢালার সময় কী করতে হয়?", options: ["পানিতে অ্যাসিড", "অ্যাসিডে পানি", "যেকোনো কিছু", "মিশ্রণ না করে"], correctOption: 0, marks: 1 },
      { questionText: "0.5 mol NaCl এর ভর কত? (Na=23, Cl=35.5)", options: ["29.25 g", "58.5 g", "117 g", "14.6 g"], correctOption: 0, marks: 1 },
      { questionText: "STP-তে 1 মোল গ্যাসের আয়তন কত?", options: ["11.2 L", "22.4 L", "44.8 L", "2.24 L"], correctOption: 1, marks: 1 },
      { questionText: "1 M দ্রবণ মানে কী?", options: ["1 g দ্রাব প্রতি 1 L দ্রবণে", "1 mol দ্রাব প্রতি 1 L দ্রবণে", "1 mol দ্রাব প্রতি 1 kg দ্রাবকে", "1 g দ্রাব প্রতি 100 mL দ্রবণে"], correctOption: 1, marks: 1 },
      { questionText: "ব্যুরেট দিয়ে কী পরিমাপ করা হয়?", options: ["ভর", "তাপমাত্রা", "তরলের আয়তন", "চাপ"], correctOption: 2, marks: 1 },
      { questionText: "সংখ্যানুপাতিক সমীকরণ নির্ণয়ে কোনটি প্রয়োজন?", options: ["শুধু মোল", "শুধু ভর", "মোলার অনুপাত ও ভর", "শুধু আয়তন"], correctOption: 2, marks: 1 },
    ]
  },
  {
    title: "রসায়ন ১ম পত্র — অধ্যায় ২: গুণগত রসায়ন MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "রাদারফোর্ডের পরমাণু মডেলে কোন অংশে ধনাত্মক চার্জ কেন্দ্রীভূত?", options: ["ইলেকট্রন মেঘে", "নিউক্লিয়াসে", "সমগ্র পরমাণুতে", "কক্ষপথে"], correctOption: 1, marks: 1 },
      { questionText: "বোর মডেল অনুযায়ী ইলেকট্রন কোথায় ঘোরে?", options: ["যেকোনো কক্ষপথে", "নির্দিষ্ট কোয়ান্টাম কক্ষপথে", "নিউক্লিয়াসে", "এলোমেলোভাবে"], correctOption: 1, marks: 1 },
      { questionText: "প্রধান কোয়ান্টাম সংখ্যা n = 3 হলে সাবশেল সংখ্যা কত?", options: ["1", "2", "3", "4"], correctOption: 2, marks: 1 },
      { questionText: "পলির বর্জন নীতি অনুযায়ী একটি অরবিটালে সর্বোচ্চ কতটি ইলেকট্রন থাকতে পারে?", options: ["1", "2", "3", "4"], correctOption: 1, marks: 1 },
      { questionText: "হুন্ডের নীতি অনুযায়ী সমশক্তির অরবিটালে ইলেকট্রন কীভাবে থাকে?", options: ["যুগলবদ্ধ হয়ে", "একাকী থেকে সর্বোচ্চ স্পিন", "এলোমেলোভাবে", "শুধু s অরবিটালে"], correctOption: 1, marks: 1 },
      { questionText: "হাইড্রোজেনের বর্ণালিতে দৃশ্যমান সিরিজ কোনটি?", options: ["লাইম্যান সিরিজ", "বামার সিরিজ", "পাশ্চেন সিরিজ", "ব্রাকেট সিরিজ"], correctOption: 1, marks: 1 },
      { questionText: "চৌম্বক কোয়ান্টাম সংখ্যা m_l = 0, ±1 হলে উপশেলটি কোনটি?", options: ["s", "p", "d", "f"], correctOption: 1, marks: 1 },
      { questionText: "KMnO₄ এর MnO₄⁻ আয়নে Mn এর আপাত যোজনী কত?", options: ["2", "4", "7", "6"], correctOption: 2, marks: 1 },
      { questionText: "দ্রাব্যতা (Solubility) বলতে কী বোঝায়?", options: ["নির্দিষ্ট তাপমাত্রায় 100 g দ্রাবকে কত গ্রাম দ্রাব দ্রবীভূত হয়", "দ্রবণের ঘনত্ব", "দ্রাবকের পরিমাণ", "দ্রাবকের আয়তন"], correctOption: 0, marks: 1 },
      { questionText: "শ্রোডিঞ্জারের সমীকরণ কোনটি বর্ণনা করে?", options: ["ইলেকট্রনের সুনির্দিষ্ট কক্ষপথ", "ইলেকট্রন পাওয়ার সম্ভাবনা", "প্রোটনের গতি", "নিউক্লিয়াসের শক্তি"], correctOption: 1, marks: 1 },
    ]
  },
  {
    title: "রসায়ন ১ম পত্র — অধ্যায় ৩: পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "পর্যায় সারণিতে বাম থেকে ডানে গেলে পারমাণবিক ব্যাসার্ধ কেমন হয়?", options: ["বাড়ে", "কমে", "অপরিবর্তিত", "প্রথমে কমে তারপর বাড়ে"], correctOption: 1, marks: 1 },
      { questionText: "তড়িৎ ঋণাত্মকতা সবচেয়ে বেশি কোন মৌলের?", options: ["অক্সিজেন", "ক্লোরিন", "ফ্লোরিন", "নাইট্রোজেন"], correctOption: 2, marks: 1 },
      { questionText: "sp³ সংকরণে অণুর আকৃতি কী?", options: ["রৈখিক", "ত্রিকোণাকার সমতলীয়", "চতুস্তলকীয়", "বর্গাকার সমতলীয়"], correctOption: 2, marks: 1 },
      { questionText: "হাইড্রোজেন বন্ধন তৈরি হওয়ার শর্ত কী?", options: ["H পরমাণু যেকোনো মৌলের সাথে", "H পরমাণু N, O বা F এর সাথে সরাসরি যুক্ত", "H পরমাণু শুধু O এর সাথে", "H পরমাণু C এর সাথে"], correctOption: 1, marks: 1 },
      { questionText: "আয়নিক বন্ধন গঠিত হয় কখন?", options: ["দুই অধাতু মিলে", "দুই ধাতু মিলে", "ধাতু ও অধাতুর মিলনে", "সমযোজী যৌগে"], correctOption: 2, marks: 1 },
      { questionText: "VSEPR তত্ত্ব ব্যবহার করে কী নির্ণয় করা হয়?", options: ["বন্ধন শক্তি", "অণুর আকৃতি", "যোজনী", "মোলার ভর"], correctOption: 1, marks: 1 },
      { questionText: "ফাজানের নীতি অনুযায়ী আয়নিক বন্ধনে সমযোজী বৈশিষ্ট্য বাড়ে যখন:", options: ["ক্যাটায়নের আকার বড়", "অ্যানায়নের আকার ছোট", "ক্যাটায়নের আকার ছোট ও চার্জ বেশি", "অ্যানায়নের চার্জ কম"], correctOption: 2, marks: 1 },
      { questionText: "CO₂ অণুর আকৃতি কোনটি?", options: ["বাঁকানো", "রৈখিক", "ত্রিকোণাকার", "পিরামিডাকার"], correctOption: 1, marks: 1 },
      { questionText: "d-ব্লক মৌলের বৈশিষ্ট্য কোনটি?", options: ["শুধু একটি অক্সিডেশন অবস্থা", "পরিবর্তনশীল অক্সিডেশন অবস্থা", "কোনো রঙিন যৌগ নেই", "প্রভাবক হিসেবে কাজ করে না"], correctOption: 1, marks: 1 },
      { questionText: "sp সংকরণে বন্ধন কোণ কত?", options: ["90°", "109.5°", "120°", "180°"], correctOption: 3, marks: 1 },
    ]
  },
  {
    title: "রসায়ন ১ম পত্র — অধ্যায় ৪: রাসায়নিক পরিবর্তন MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "রাসায়নিক সাম্যাবস্থায় ভর ক্রিয়া সূত্র অনুযায়ী Kc = ?", options: ["বিক্রিয়কের ঘনমাত্রার গুণফল / উৎপাদের ঘনমাত্রার গুণফল", "উৎপাদের ঘনমাত্রার গুণফল / বিক্রিয়কের ঘনমাত্রার গুণফল", "বিক্রিয়কের ভরের অনুপাত", "উৎপাদের মোলার ভর"], correctOption: 1, marks: 1 },
      { questionText: "লা শাতেলিয়ারের নীতি কী বলে?", options: ["সাম্যাবস্থায় বিক্রিয়া থামে", "চাপ বা ঘনমাত্রা পরিবর্তন করলে সাম্য পরিবর্তনের বিরুদ্ধে সরে", "তাপমাত্রা সাম্যকে প্রভাবিত করে না", "প্রভাবক সাম্য পরিবর্তন করে"], correctOption: 1, marks: 1 },
      { questionText: "pH = -log[H⁺], যদি [H⁺] = 10⁻⁷ mol/L হয় তাহলে pH = ?", options: ["3", "5", "7", "9"], correctOption: 2, marks: 1 },
      { questionText: "বাফার দ্রবণে pH-এর পরিবর্তন প্রতিরোধ করে কে?", options: ["শুধু অ্যাসিড", "শুধু ক্ষার", "দুর্বল অ্যাসিড ও এর লবণ (বা দুর্বল ক্ষার ও তার লবণ)", "শুধু পানি"], correctOption: 2, marks: 1 },
      { questionText: "হেসের সূত্র কোন রাশির উপর ভিত্তি করে?", options: ["শক্তির নিত্যতা", "ভরের নিত্যতা", "এনট্রপি", "গিবস শক্তি"], correctOption: 0, marks: 1 },
      { questionText: "সক্রিয়ণ শক্তি (Activation Energy) কী?", options: ["বিক্রিয়া শেষে নির্গত তাপ", "বিক্রিয়া শুরু করতে প্রয়োজনীয় ন্যূনতম শক্তি", "উৎপাদের মোট শক্তি", "বিক্রিয়কের মোট শক্তি"], correctOption: 1, marks: 1 },
      { questionText: "বিক্রিয়ার হারের উপর তাপমাত্রা বাড়লে কী হয়?", options: ["হার কমে", "হার অপরিবর্তিত", "হার বাড়ে", "বিক্রিয়া বন্ধ হয়"], correctOption: 2, marks: 1 },
      { questionText: "পানির আয়নিক গুণফল Kw = ?", options: ["10⁻⁷", "10⁻¹⁴", "10⁻¹²", "10⁻⁷ × 10⁻⁷"], correctOption: 1, marks: 1 },
      { questionText: "এক্সোথার্মিক বিক্রিয়ায় ΔH কেমন?", options: ["ΔH > 0", "ΔH = 0", "ΔH < 0", "ΔH = ∞"], correctOption: 2, marks: 1 },
      { questionText: "গ্রিন কেমিস্ট্রির মূল উদ্দেশ্য কী?", options: ["বিক্রিয়ার হার বাড়ানো", "পরিবেশবান্ধব রাসায়নিক প্রক্রিয়া প্রয়োগ", "বেশি উৎপাদ তৈরি", "প্রভাবক ব্যবহার কমানো"], correctOption: 1, marks: 1 },
    ]
  },
  {
    title: "রসায়ন ১ম পত্র — অধ্যায় ৫: কর্মমুখী রসায়ন MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "কলয়েড কী?", options: ["সত্যিকার দ্রবণ", "ভিন্নধর্মী মিশ্রণ যেখানে কণার আকার 1-1000 nm", "সমসত্ত্ব মিশ্রণ", "সাসপেনশন"], correctOption: 1, marks: 1 },
      { questionText: "দুধ কোন ধরনের কলয়েড?", options: ["সল", "ইমালশন", "ফোম", "জেল"], correctOption: 1, marks: 1 },
      { questionText: "প্রিজারভেটিভ ব্যবহারের উদ্দেশ্য কী?", options: ["খাদ্যের স্বাদ বাড়ানো", "খাদ্যকে দীর্ঘ সময়ের জন্য সংরক্ষণ করা", "খাদ্যের রঙ পরিবর্তন", "খাদ্যের পুষ্টিমান বাড়ানো"], correctOption: 1, marks: 1 },
      { questionText: "কৌটাজাতকরণ (Canning) প্রক্রিয়ায় কোনটি মূল উদ্দেশ্য?", options: ["খাদ্যে রং মেশানো", "জীবাণু ধ্বংস করে বায়ুরোধী পাত্রে সংরক্ষণ", "খাদ্যকে হিমায়িত করা", "খাদ্যে লবণ মেশানো"], correctOption: 1, marks: 1 },
      { questionText: "গ্লাস ক্লিনারে সাধারণত কোনটি থাকে?", options: ["HCl", "NaOH", "অ্যামোনিয়া দ্রবণ", "H₂SO₄"], correctOption: 2, marks: 1 },
      { questionText: "টয়লেট ক্লিনারে কস্টিক সোডা (NaOH) থাকে কারণ:", options: ["এটি অ্যাসিডিক", "এটি চর্বি ও জৈব পদার্থ গলায়", "এটি সুগন্ধি", "এটি রঙ দেয়"], correctOption: 1, marks: 1 },
      { questionText: "সাসপেনশন ও কলয়েডের মধ্যে পার্থক্য কোনটি?", options: ["সাসপেনশনে কণা ছোট, কলয়েডে বড়", "সাসপেনশনে কণা বড় (>1000 nm), কলয়েডে 1-1000 nm", "দুটি সমান", "কোনো পার্থক্য নেই"], correctOption: 1, marks: 1 },
      { questionText: "পারফিউমে মূলত কী ধরনের যৌগ থাকে?", options: ["অম্লীয় যৌগ", "উদ্বায়ী সুগন্ধি জৈব যৌগ", "লবণ", "ক্ষারীয় যৌগ"], correctOption: 1, marks: 1 },
      { questionText: "কোয়াগুলেশন প্রক্রিয়ায় কলয়েড কণার কী পরিবর্তন হয়?", options: ["কণা ছোট হয়", "কণা বড় হয়ে তলানি পড়ে", "কণা দ্রবীভূত হয়", "কণার রঙ পরিবর্তিত হয়"], correctOption: 1, marks: 1 },
      { questionText: "মাখন থেকে ঘি উৎপাদনে কোন প্রক্রিয়া ব্যবহার হয়?", options: ["কলয়েড গঠন", "বাষ্পীভবন ও পানি-অপ্রোটিন পৃথকীকরণ", "সাসপেনশন", "ক্রিস্টালিজেশন"], correctOption: 1, marks: 1 },
    ]
  },
];

async function seedChemExams() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅ Connected to MongoDB");

    const course = await Course.findOne({ title: "Chemistry - 1st Paper (HSC)" });
    if (!course) { console.log("❌ Chemistry course not found! Run seedChemistry.js first."); process.exit(1); }

    let created = 0, skipped = 0;
    for (const examData of chemExams) {
      const exists = await Exam.findOne({ title: examData.title });
      if (exists) { skipped++; continue; }
      const exam = new Exam({ ...examData, courseId: course._id, isActive: true });
      await exam.save();
      created++;
      console.log(`  ✅ ${examData.title}`);
    }

    console.log(`\n📝 Chemistry Exams: ${created} created, ${skipped} already existed`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

seedChemExams();
