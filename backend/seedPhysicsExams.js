require("dotenv").config();
const mongoose = require("mongoose");
const Course = require("./models/Course");
const Exam = require("./models/Exam");

const physicsExams = [
  {
    title: "পদার্থ ১ম পত্র — অধ্যায় ১: ভৌত জগৎ ও পরিমাপ MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "SI পদ্ধতিতে দৈর্ঘ্যের একক কোনটি?", options: ["সেন্টিমিটার", "মিটার", "ফুট", "ইঞ্চি"], correctOption: 1, marks: 1 },
      { questionText: "মাত্রা বিশ্লেষণ কোন কাজে ব্যবহৃত হয়?", options: ["শুধু গতিবিদ্যায়", "সূত্রের সঠিকতা যাচাইয়ে", "শুধু তাপগতিবিদ্যায়", "রাসায়নিক বিক্রিয়ায়"], correctOption: 1, marks: 1 },
      { questionText: "কোনটি মৌলিক রাশি?", options: ["বল", "বেগ", "ভরবেগ", "তাপমাত্রা"], correctOption: 3, marks: 1 },
      { questionText: "পরিমাপে শতকরা ত্রুটি কীভাবে প্রকাশ করা হয়?", options: ["(প্রকৃত মান / পরিমাপ) × 100", "(পরম ত্রুটি / প্রকৃত মান) × 100", "পরম ত্রুটি × 100", "পরিমাপ × প্রকৃত মান × 100"], correctOption: 1, marks: 1 },
      { questionText: "1 আলোকবর্ষ সমান কতটি মিটার (প্রায়)?", options: ["9.46 × 10¹⁵ m", "9.46 × 10¹² m", "3.0 × 10⁸ m", "1.5 × 10¹¹ m"], correctOption: 0, marks: 1 },
      { questionText: "কোনটি লব্ধ রাশি?", options: ["সময়", "ভর", "দৈর্ঘ্য", "ত্বরণ"], correctOption: 3, marks: 1 },
      { questionText: "সার্থক অঙ্ক (Significant figures) এর গুরুত্ব কী?", options: ["শুধু গণনায়", "পরিমাপের নির্ভুলতা প্রকাশে", "একক নির্ধারণে", "মাত্রা নির্ণয়ে"], correctOption: 1, marks: 1 },
      { questionText: "ভরের SI একক কোনটি?", options: ["গ্রাম", "পাউন্ড", "কেজি", "টন"], correctOption: 2, marks: 1 },
      { questionText: "দৈর্ঘ্যের মাত্রা কোনটি?", options: ["M", "L", "T", "K"], correctOption: 1, marks: 1 },
      { questionText: "পরম ত্রুটি = ?", options: ["পরিমাপ + প্রকৃত মান", "|পরিমাপ − প্রকৃত মান|", "পরিমাপ × প্রকৃত মান", "পরিমাপ / প্রকৃত মান"], correctOption: 1, marks: 1 },
    ]
  },
  {
    title: "পদার্থ ১ম পত্র — অধ্যায় ২: ভেক্টর MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "দুটি ভেক্টর পরস্পর লম্ব হলে তাদের ডট গুণফল কত?", options: ["|A||B|", "1", "0", "-|A||B|"], correctOption: 2, marks: 1 },
      { questionText: "একক ভেক্টরের মান কত?", options: ["0", "1", "অসীম", "ভেক্টরের উপর নির্ভর করে"], correctOption: 1, marks: 1 },
      { questionText: "ক্রস গুণফলের ফলাফল কী ধরনের রাশি?", options: ["স্কেলার", "ভেক্টর", "মাত্রাহীন", "কোনোটি নয়"], correctOption: 1, marks: 1 },
      { questionText: "A × A = ?", options: ["|A|²", "A²", "শূন্য ভেক্টর", "1"], correctOption: 2, marks: 1 },
      { questionText: "দুটি ভেক্টর একই দিকে হলে তাদের ক্রস গুণফল কত?", options: ["|A||B|", "0", "|A||B|sin90°", "সর্বোচ্চ মান"], correctOption: 1, marks: 1 },
      { questionText: "ভেক্টর A⃗ = 3î + 4ĵ হলে |A| = ?", options: ["7", "√7", "5", "25"], correctOption: 2, marks: 1 },
      { questionText: "লব্ধি ভেক্টরের দিক নির্ণয়ে কোন নিয়ম ব্যবহার হয়?", options: ["ডান হস্ত নিয়ম", "বাম হস্ত নিয়ম", "লব্ধির সূত্র", "সমান্তরাল বাহু নিয়ম"], correctOption: 0, marks: 1 },
      { questionText: "কোনটি স্কেলার রাশি?", options: ["বেগ", "বল", "কাজ", "সরণ"], correctOption: 2, marks: 1 },
      { questionText: "ভেক্টর উপাংশ বিভাজনে x-উপাংশ = Acosθ হলে y-উপাংশ = ?", options: ["Acosθ", "Atanθ", "Asinθ", "A/sinθ"], correctOption: 2, marks: 1 },
      { questionText: "A⃗ · B⃗ = |A||B|cosθ হলে, দুই ভেক্টর সমান্তরাল হলে θ = ?", options: ["90°", "180°", "0°", "45°"], correctOption: 2, marks: 1 },
    ]
  },
  {
    title: "পদার্থ ১ম পত্র — অধ্যায় ৩: গতিবিদ্যা MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "প্রাসের সর্বোচ্চ উচ্চতায় উল্লম্ব বেগ কত?", options: ["সর্বোচ্চ", "প্রারম্ভিক বেগ", "0", "g"], correctOption: 2, marks: 1 },
      { questionText: "v = u + at সূত্রে a = 0 হলে কী বোঝায়?", options: ["সমত্বরণ গতি", "সমবেগ গতি", "স্থিতি", "অসম গতি"], correctOption: 1, marks: 1 },
      { questionText: "কৌণিক বেগের একক কোনটি?", options: ["m/s", "rad/s", "m/s²", "rad/s²"], correctOption: 1, marks: 1 },
      { questionText: "20 m/s বেগে ছোড়া বস্তু 4 s পরে স্থির হলে ত্বরণ কত?", options: ["-4 m/s²", "-5 m/s²", "5 m/s²", "4 m/s²"], correctOption: 1, marks: 1 },
      { questionText: "প্রাসের গতিতে কোনটি সঠিক?", options: ["অনুভূমিক বেগ পরিবর্তিত হয়", "উল্লম্ব বেগ ধ্রুবক", "অনুভূমিক বেগ ধ্রুবক", "উভয় বেগ পরিবর্তিত হয় না"], correctOption: 2, marks: 1 },
      { questionText: "s = ut + ½at² সূত্রে u = 0 এবং a = g হলে s = ?", options: ["gt²", "½gt²", "2gt²", "g/t²"], correctOption: 1, marks: 1 },
      { questionText: "আপেক্ষিক বেগ কোনটি?", options: ["দুই বস্তুর বেগের সমষ্টি", "এক বস্তুর বেগ অপর বস্তুর সাপেক্ষে", "গড় বেগ", "কোনোটি নয়"], correctOption: 1, marks: 1 },
      { questionText: "গ্রাফে বেগ-সময় রেখার ঢাল কী প্রকাশ করে?", options: ["সরণ", "ত্বরণ", "বেগ", "দূরত্ব"], correctOption: 1, marks: 1 },
      { questionText: "v² = u² + 2as সূত্রে a = 0 হলে?", options: ["v = u", "v = 0", "v = 2u", "v = u/2"], correctOption: 0, marks: 1 },
      { questionText: "প্রাসের পাল্লা (Range) সর্বোচ্চ হয় যখন নিক্ষেপ কোণ = ?", options: ["30°", "45°", "60°", "90°"], correctOption: 1, marks: 1 },
    ]
  },
  {
    title: "পদার্থ ১ম পত্র — অধ্যায় ৪: নিউটনীয় বলবিদ্যা MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "নিউটনের প্রথম সূত্র কী?", options: ["F = ma", "জড়তার সূত্র", "ক্রিয়া-প্রতিক্রিয়া সূত্র", "ভরবেগের সূত্র"], correctOption: 1, marks: 1 },
      { questionText: "ভরবেগের পরিবর্তনের হার কীসের সমান?", options: ["কাজ", "শক্তি", "বল", "ত্বরণ"], correctOption: 2, marks: 1 },
      { questionText: "জড়তার ভ্রামকের SI একক কোনটি?", options: ["kg·m", "kg·m²", "kg/m", "kg·m/s"], correctOption: 1, marks: 1 },
      { questionText: "টর্ক = ?", options: ["F × r × cosθ", "F × r × sinθ", "F/r", "F + r"], correctOption: 1, marks: 1 },
      { questionText: "কেন্দ্রমুখী ত্বরণ a = ?", options: ["v²r", "v/r", "v²/r", "vr"], correctOption: 2, marks: 1 },
      { questionText: "সংঘর্ষে কোনটি সংরক্ষিত থাকে?", options: ["শুধু শক্তি", "শুধু ভরবেগ", "সর্বদা ভরবেগ ও শক্তি", "ভরবেগ (সর্বদা)"], correctOption: 3, marks: 1 },
      { questionText: "রকেটের গতি কোন নীতির উপর ভিত্তি করে?", options: ["নিউটনের ১ম সূত্র", "ভরবেগের নিত্যতা", "শক্তির নিত্যতা", "গ্যালিলিওর সূত্র"], correctOption: 1, marks: 1 },
      { questionText: "লিফট ঊর্ধ্বমুখী ত্বরণে থাকলে আপাত ওজন কেমন হয়?", options: ["প্রকৃত ওজনের সমান", "প্রকৃত ওজনের বেশি", "প্রকৃত ওজনের কম", "শূন্য"], correctOption: 1, marks: 1 },
      { questionText: "কৌণিক গতিশক্তি = ?", options: ["½mv²", "½Iω²", "Iω", "½mω²"], correctOption: 1, marks: 1 },
      { questionText: "নিউটনের তৃতীয় সূত্র অনুযায়ী ক্রিয়া ও প্রতিক্রিয়া বল কী?", options: ["একই বস্তুতে কাজ করে", "সর্বদা সমান ও বিপরীতমুখী", "একই দিকে কাজ করে", "ভিন্ন মানের"], correctOption: 1, marks: 1 },
    ]
  },
  {
    title: "পদার্থ ১ম পত্র — অধ্যায় ৫: কাজ, শক্তি ও ক্ষমতা MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "কাজের সংজ্ঞা: W = ?", options: ["F + d", "F × d × cosθ", "F/d", "F × d × sinθ"], correctOption: 1, marks: 1 },
      { questionText: "গতিশক্তি KE = ?", options: ["mv", "mv²", "½mv²", "2mv²"], correctOption: 2, marks: 1 },
      { questionText: "শক্তির SI একক কোনটি?", options: ["ওয়াট", "জুল", "নিউটন", "পাস্কেল"], correctOption: 1, marks: 1 },
      { questionText: "ক্ষমতা = ?", options: ["কাজ × সময়", "কাজ / সময়", "শক্তি × সময়", "বল × সময়"], correctOption: 1, marks: 1 },
      { questionText: "যান্ত্রিক শক্তির নিত্যতা সূত্র অনুযায়ী:", options: ["KE + PE = ধ্রুবক", "KE = PE সর্বদা", "KE × PE = ধ্রুবক", "KE − PE = ধ্রুবক"], correctOption: 0, marks: 1 },
      { questionText: "স্প্রিং-এ সঞ্চিত স্থিতিশক্তি = ?", options: ["kx", "½kx²", "kx²", "2kx"], correctOption: 1, marks: 1 },
      { questionText: "কর্মদক্ষতা = ?", options: ["(ইনপুট / আউটপুট) × 100%", "(আউটপুট / ইনপুট) × 100%", "আউটপুট − ইনপুট", "ইনপুট + আউটপুট"], correctOption: 1, marks: 1 },
      { questionText: "বল ও সরণ লম্বাভাবে থাকলে কাজ কত?", options: ["সর্বোচ্চ", "শূন্য", "বলের মান", "সরণের মান"], correctOption: 1, marks: 1 },
      { questionText: "1 ওয়াট = ?", options: ["1 J × 1 s", "1 J / 1 s", "1 N / 1 m", "1 kg × 1 m"], correctOption: 1, marks: 1 },
      { questionText: "অভিকর্ষের বিরুদ্ধে h উচ্চতায় তোলা m ভরের বস্তুর স্থিতিশক্তি?", options: ["mgh²", "½mgh", "mgh", "mg/h"], correctOption: 2, marks: 1 },
    ]
  },
  {
    title: "পদার্থ ১ম পত্র — অধ্যায় ৬: মহাকর্ষ ও অভিকর্ষ MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "নিউটনের মহাকর্ষ সূত্র: F = ?", options: ["Gm₁m₂r²", "Gm₁m₂/r²", "Gm₁/m₂r", "G/m₁m₂r²"], correctOption: 1, marks: 1 },
      { questionText: "g = GM/R² সূত্রে M ও R দ্বিগুণ হলে g কেমন হবে?", options: ["দ্বিগুণ", "চারগুণ", "অর্ধেক", "অপরিবর্তিত"], correctOption: 2, marks: 1 },
      { questionText: "কেপলারের তৃতীয় সূত্র: T² ∝ ?", options: ["r", "r²", "r³", "1/r"], correctOption: 2, marks: 1 },
      { questionText: "ভূ-স্থির উপগ্রহের পর্যায়কাল কত?", options: ["12 ঘণ্টা", "24 ঘণ্টা", "36 ঘণ্টা", "6 ঘণ্টা"], correctOption: 1, marks: 1 },
      { questionText: "মুক্তিবেগের সূত্র: ve = ?", options: ["√(GM/R)", "√(2GM/R)", "√(GM/2R)", "2GM/R"], correctOption: 1, marks: 1 },
      { questionText: "পৃথিবীর পৃষ্ঠে g এর মান প্রায় কত?", options: ["9.0 m/s²", "9.8 m/s²", "10.8 m/s²", "8.9 m/s²"], correctOption: 1, marks: 1 },
      { questionText: "সরল দোলকের পর্যায়কাল T = ?", options: ["2π√(l/g)", "2π√(g/l)", "π√(l/g)", "2√(l/g)"], correctOption: 0, marks: 1 },
      { questionText: "সেকেন্ড দোলকের পর্যায়কাল কত?", options: ["1 s", "2 s", "0.5 s", "4 s"], correctOption: 1, marks: 1 },
      { questionText: "উচ্চতা বাড়লে g এর মান কেমন হয়?", options: ["বাড়ে", "কমে", "অপরিবর্তিত থাকে", "শূন্য হয়"], correctOption: 1, marks: 1 },
      { questionText: "মহাকর্ষীয় ধ্রুবক G এর SI একক কোনটি?", options: ["N·m²/kg²", "N·m/kg", "kg·m/N", "N/kg²"], correctOption: 0, marks: 1 },
    ]
  },
  {
    title: "পদার্থ ১ম পত্র — অধ্যায় ৭: পদার্থের গাঠনিক ধর্ম MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "হুকের সূত্র: F = ?", options: ["kx²", "kx", "k/x", "x/k"], correctOption: 1, marks: 1 },
      { questionText: "ইয়ং গুণাঙকের SI একক কোনটি?", options: ["N", "Pa (N/m²)", "N/m", "J"], correctOption: 1, marks: 1 },
      { questionText: "পৃষ্ঠটানের SI একক কোনটি?", options: ["N/m²", "N/m", "J/m", "Pa"], correctOption: 1, marks: 1 },
      { questionText: "পয়সনের অনুপাত = ?", options: ["অনুদৈর্ঘ্য বিকৃতি / পার্শ্ব বিকৃতি", "পার্শ্ব বিকৃতি / অনুদৈর্ঘ্য বিকৃতি", "পীড়ন / বিকৃতি", "বিকৃতি / পীড়ন"], correctOption: 1, marks: 1 },
      { questionText: "স্থিতিস্থাপক সীমার মধ্যে পীড়ন ও বিকৃতির অনুপাত ধ্রুবক — এটি কোন সূত্র?", options: ["নিউটনের সূত্র", "হুকের সূত্র", "বার্নুলির সূত্র", "আর্কিমিডিসের সূত্র"], correctOption: 1, marks: 1 },
      { questionText: "তরলের মধ্যে দিয়ে চলন্ত বস্তুতে কোন বল কাজ করে?", options: ["পৃষ্ঠটান", "সান্দ্র বল", "স্থিতিস্থাপক বল", "মহাকর্ষ বল"], correctOption: 1, marks: 1 },
      { questionText: "কৈশিক নলে তরলের উচ্চতা পৃষ্ঠটানের সাথে কীভাবে সম্পর্কিত?", options: ["বিপরীত", "সরাসরি সমানুপাতিক", "বর্গের সমানুপাতিক", "সম্পর্কহীন"], correctOption: 1, marks: 1 },
      { questionText: "প্যাসকেলের সূত্র প্রযোজ্য কোনটিতে?", options: ["কঠিন পদার্থে", "তরল ও গ্যাসে", "শুধু গ্যাসে", "শুধু তরলে"], correctOption: 1, marks: 1 },
      { questionText: "আয়তন গুণাঙক K = ?", options: ["আয়তন পীড়ন × আয়তন বিকৃতি", "আয়তন পীড়ন / আয়তন বিকৃতি", "আয়তন বিকৃতি / আয়তন পীড়ন", "পীড়ন + বিকৃতি"], correctOption: 1, marks: 1 },
      { questionText: "স্প্রিং-এ সঞ্চিত স্থিতিশক্তি = ?", options: ["kx", "½kx²", "kx²", "2kx"], correctOption: 1, marks: 1 },
    ]
  },
  {
    title: "পদার্থ ১ম পত্র — অধ্যায় ৮: পর্যায়বৃত্ত গতি MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "সরল স্পন্দন গতিতে কোন বিন্দুতে বেগ সর্বোচ্চ?", options: ["সর্বোচ্চ সরণে", "সাম্যাবস্থানে", "পর্যায়কালের শেষে", "যেকোনো বিন্দুতে"], correctOption: 1, marks: 1 },
      { questionText: "SHM-এ ত্বরণ a = ?", options: ["ω²x", "-ω²x", "ωx", "-ωx"], correctOption: 1, marks: 1 },
      { questionText: "পর্যায়কাল T = ?", options: ["f", "1/f", "2f", "f/2"], correctOption: 1, marks: 1 },
      { questionText: "SHM-এ সর্বোচ্চ বেগ v_max = ?", options: ["ωA", "ω²A", "A/ω", "ω/A"], correctOption: 0, marks: 1 },
      { questionText: "সরল দোলকের পর্যায়কাল কোনটির উপর নির্ভর করে না?", options: ["দোলকের দৈর্ঘ্য", "অভিকর্ষ", "দোলকের ভর", "উভয় (দৈর্ঘ্য ও অভিকর্ষের উপর)"], correctOption: 2, marks: 1 },
      { questionText: "SHM-এ মোট শক্তি E = ?", options: ["½mω²A", "½mω²A²", "mω²A²", "mωA²"], correctOption: 1, marks: 1 },
      { questionText: "দশাকোণ (Phase angle) কীসের পরিমাপ?", options: ["কম্পাঙ্ক", "দিকের পরিবর্তন", "প্রারম্ভিক অবস্থা ও সময়ের পরিবর্তন", "বিস্তার"], correctOption: 2, marks: 1 },
      { questionText: "সেকেন্ড দোলকের দৈর্ঘ্য প্রায় কত (g = 9.8)?", options: ["0.5 m", "0.99 m", "1.5 m", "2.0 m"], correctOption: 1, marks: 1 },
      { questionText: "SHM-এর ব্যবকলনীয় সমীকরণ কোনটি?", options: ["d²x/dt² + ω²x = 0", "d²x/dt² − ω²x = 0", "dx/dt + ωx = 0", "dx/dt − ω²x = 0"], correctOption: 0, marks: 1 },
      { questionText: "SHM-এ সর্বোচ্চ সরণের বিন্দুতে গতিশক্তি কত?", options: ["সর্বোচ্চ", "½mω²A²", "0", "mω²A²"], correctOption: 2, marks: 1 },
    ]
  },
  {
    title: "পদার্থ ১ম পত্র — অধ্যায় ৯: তরঙ্গ MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "তরঙ্গদৈর্ঘ্য (λ), কম্পাঙ্ক (f) ও তরঙ্গবেগ (v) এর সম্পর্ক?", options: ["v = f/λ", "v = fλ", "v = λ/f", "f = vλ"], correctOption: 1, marks: 1 },
      { questionText: "ডপলার প্রভাবে উৎস কাছে এলে শ্রোতার কাছে কম্পাঙ্ক কেমন হয়?", options: ["কমে", "বাড়ে", "অপরিবর্তিত থাকে", "শূন্য হয়"], correctOption: 1, marks: 1 },
      { questionText: "দুটি তরঙ্গের উপরিপাতনের ফলে কী ঘটে?", options: ["শুধু প্রশস্ততা বাড়ে", "ব্যতিচার ও অপবর্তন", "শুধু কম্পাঙ্ক বাড়ে", "তরঙ্গ বিনষ্ট হয়"], correctOption: 1, marks: 1 },
      { questionText: "স্থির তরঙ্গের গর্ভস্থল (Node) কী?", options: ["সর্বোচ্চ কম্পনের বিন্দু", "শূন্য কম্পনের বিন্দু", "সর্বোচ্চ চাপের বিন্দু", "সর্বোচ্চ ঘনত্বের বিন্দু"], correctOption: 1, marks: 1 },
      { questionText: "বীট কম্পাঙ্ক = ?", options: ["f₁ + f₂", "|f₁ − f₂|", "f₁ × f₂", "f₁/f₂"], correctOption: 1, marks: 1 },
      { questionText: "শব্দের তীব্রতা লেভেল পরিমাপের একক কোনটি?", options: ["হার্জ", "ডেসিবেল", "ওয়াট", "পাস্কেল"], correctOption: 1, marks: 1 },
      { questionText: "অনুদৈর্ঘ্য তরঙ্গের উদাহরণ কোনটি?", options: ["আলো", "শব্দ", "X-রশ্মি", "বেতার তরঙ্গ"], correctOption: 1, marks: 1 },
      { questionText: "দুটি তরঙ্গের গঠনমূলক ব্যতিচারের শর্ত কী?", options: ["পথ পার্থক্য = (2n+1)λ/2", "পথ পার্থক্য = nλ", "দশা পার্থক্য = π", "কম্পাঙ্ক ভিন্ন হতে হবে"], correctOption: 1, marks: 1 },
      { questionText: "টানা তারে তরঙ্গবেগ v = ?", options: ["√(T/μ)", "√(μ/T)", "T/μ", "μ/T"], correctOption: 0, marks: 1 },
      { questionText: "অগ্রগামী তরঙ্গের সাধারণ সমীকরণ y = A sin(ωt − kx) এ k = ?", options: ["ω/v", "v/ω", "2π/λ", "λ/2π"], correctOption: 2, marks: 1 },
    ]
  },
  {
    title: "পদার্থ ১ম পত্র — অধ্যায় ১০: আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "বয়েলের সূত্র অনুযায়ী ধ্রুব তাপমাত্রায় গ্যাসের চাপ ও আয়তন:", options: ["সমানুপাতিক", "ব্যস্তানুপাতিক", "সমান", "বর্গের সমানুপাতিক"], correctOption: 1, marks: 1 },
      { questionText: "আদর্শ গ্যাস সমীকরণ: PV = ?", options: ["nRT", "NkT", "উভয়ই সঠিক", "কোনোটিই নয়"], correctOption: 2, marks: 1 },
      { questionText: "গ্যাসের RMS বেগ v_rms = ?", options: ["√(3RT/M)", "√(RT/M)", "√(2RT/M)", "3RT/M"], correctOption: 0, marks: 1 },
      { questionText: "চার্লসের সূত্র অনুযায়ী ধ্রুব চাপে:", options: ["V ∝ 1/T", "V ∝ T", "V ∝ T²", "V = ধ্রুবক"], correctOption: 1, marks: 1 },
      { questionText: "গ্যাসের গতিশক্তি KE = ?", options: ["(3/2)nRT", "nRT", "(1/2)nRT", "3nRT"], correctOption: 0, marks: 1 },
      { questionText: "গ্যাস অণুর স্বাধীনতার মাত্রা (f) এবং মোট শক্তি U = ?", options: ["(f/2)nRT", "(f/2)RT", "fnRT", "nRT/f"], correctOption: 0, marks: 1 },
      { questionText: "আভোগেড্রো সংখ্যা NA ≈ ?", options: ["6.023 × 10²³", "6.023 × 10²²", "6.023 × 10²⁴", "3.0 × 10⁸"], correctOption: 0, marks: 1 },
      { questionText: "গে-লুসাকের সূত্র: ধ্রুব আয়তনে P ∝ ?", options: ["1/T", "T", "T²", "√T"], correctOption: 1, marks: 1 },
      { questionText: "বায়ুর তুলনায় হালকা গ্যাসের RMS বেগ:", options: ["কম", "বেশি", "সমান", "সম্পর্ক নেই"], correctOption: 1, marks: 1 },
      { questionText: "ম্যাক্সওয়েলের গড় মুক্ত পথ কোনটিকে প্রভাবিত করে?", options: ["গ্যাসের রঙ", "গ্যাসের সান্দ্রতা ও তাপ পরিবাহিতা", "গ্যাসের আয়তন শুধু", "গ্যাসের চাপ শুধু"], correctOption: 1, marks: 1 },
    ]
  },
];

async function seedPhysicsExams() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅ Connected to MongoDB");

    const course = await Course.findOne({ title: "Physics - 1st Paper (HSC)" });
    if (!course) { console.log("❌ Physics course not found!"); process.exit(1); }

    let created = 0, skipped = 0;
    for (const examData of physicsExams) {
      const exists = await Exam.findOne({ title: examData.title });
      if (exists) { skipped++; continue; }
      const exam = new Exam({ ...examData, courseId: course._id, isActive: true });
      await exam.save();
      created++;
      console.log(`  ✅ ${examData.title}`);
    }

    console.log(`\n📝 Physics Exams: ${created} created, ${skipped} already existed`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

seedPhysicsExams();
