require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Course = require("./models/Course");

const chemVideos = [
  { title: "অধ্যায় ১ — ল্যাবরেটরির নিরাপদ ব্যবহার: সাজেশন ভিডিও", url: "https://www.youtube.com/watch?v=CYlIT5rWL7E", order: 1 },
  { title: "অধ্যায় ১ — ল্যাবরেটরিতে ব্যবহৃত উপকরণ", url: "https://www.youtube.com/watch?v=DRX7CLjDM30", order: 2 },
  { title: "অধ্যায় ১ — মোল সংখ্যার ধারণা (Concept of Mole)", url: "https://www.youtube.com/watch?v=Y9SG5gurfDk", order: 3 },
  { title: "অধ্যায় ১ — ঘনমাত্রা (Concentration)", url: "https://www.youtube.com/watch?v=XHPsyTAMoIQ", order: 4 },
  { title: "অধ্যায় ১ — সংখ্যানুপাতিক সমীকরণ (Proportional Equation)", url: "https://www.youtube.com/watch?v=C-yIOyUkMOg", order: 5 },
  { title: "অধ্যায় ১ — পল বুঙ্গি ব্যালান্স (Paul Bunge Balance)", url: "https://www.youtube.com/watch?v=XH3uoAQ0ut8", order: 6 },
  { title: "অধ্যায় ২ — গুণগত রসায়ন: সাজেশন ভিডিও", url: "https://www.youtube.com/watch?v=CKfs2SNVrkg", order: 7 },
  { title: "অধ্যায় ২ — রাদারফোর্ডের আলফা কণা বিচ্ছুরণ", url: "https://www.youtube.com/watch?v=x0DEnRSRCz0", order: 8 },
  { title: "অধ্যায় ২ — থমসন ও রাদারফোর্ড পরমাণু মডেল", url: "https://www.youtube.com/watch?v=zEa93tHffeI", order: 9 },
  { title: "অধ্যায় ২ — বোর পরমাণু মডেলের ১ম ও ২য় প্রস্তাব", url: "https://www.youtube.com/watch?v=7BNxDHzRtDY", order: 10 },
  { title: "অধ্যায় ২ — বোর পরমাণু মডেলের ৩য় প্রস্তাব", url: "https://www.youtube.com/watch?v=ptT-gOmleaI", order: 11 },
  { title: "অধ্যায় ২ — লাইম্যান, বামার, পাশ্চেন, ব্রাকেট, ফান্ড সারণী", url: "https://www.youtube.com/watch?v=v_NRRL5M2jg", order: 12 },
  { title: "অধ্যায় ২ — শ্রোডিঞ্জারের সমীকরণ (Schrödinger Equation)", url: "https://www.youtube.com/watch?v=UUnUBv0bwr8", order: 13 },
  { title: "অধ্যায় ২ — প্রধান কোয়ান্টাম সংখ্যা ও সহকারী কোয়ান্টাম সংখ্যা", url: "https://www.youtube.com/watch?v=WhjfzlThWJo", order: 14 },
  { title: "অধ্যায় ২ — চৌম্বক ও স্পিন কোয়ান্টাম সংখ্যা", url: "https://www.youtube.com/watch?v=oW32DfBC1Bg", order: 15 },
  { title: "অধ্যায় ২ — আউফবাউ নীতি ও হুন্ডের নীতি", url: "https://www.youtube.com/watch?v=zWgs6aAF1MQ", order: 16 },
  { title: "অধ্যায় ২ — পলির বর্জন নীতি (Pauli's Exclusion Principle)", url: "https://www.youtube.com/watch?v=EB0jRT28wcg", order: 17 },
  { title: "অধ্যায় ২ — দ্রাব্যতা পর্ব-১ (Solubility Part 1)", url: "https://www.youtube.com/watch?v=HNddNCQ5giQ", order: 18 },
  { title: "অধ্যায় ২ — দ্রাব্যতা পর্ব-২ (Solubility Part 2)", url: "https://www.youtube.com/watch?v=2AQ9Sj-sXwc", order: 19 },
  { title: "অধ্যায় ২ — দ্রাব্যতা পর্ব-৩ (Solubility Part 3)", url: "https://www.youtube.com/watch?v=qCBlfTLxg8k", order: 20 },
  { title: "অধ্যায় ৩ — মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন: সাজেশন ভিডিও", url: "https://www.youtube.com/watch?v=nLGdukdCp7k", order: 21 },
  { title: "অধ্যায় ৩ — পর্যায় সারণির ধারণা ও s, p, d, f-ব্লক মৌলের বৈশিষ্ট্য", url: "https://www.youtube.com/watch?v=S6yp4gbW1F8", order: 22 },
  { title: "অধ্যায় ৩ — s-ব্লক মৌলের সাধারণ ধর্মাবলি", url: "https://www.youtube.com/watch?v=EWdzyqmSdQM", order: 23 },
  { title: "অধ্যায় ৩ — p-ব্লক মৌলের (গ্রুপ ১৩, ১৪) ধর্মাবলি", url: "https://www.youtube.com/watch?v=KQysaw7QkLQ", order: 24 },
  { title: "অধ্যায় ৩ — p-ব্লক মৌলের (গ্রুপ ১৫, ১৬, ১৭, ১৮) ধর্মাবলি", url: "https://www.youtube.com/watch?v=IUeYlFmNges", order: 25 },
  { title: "অধ্যায় ৩ — d-ব্লক মৌল ও অবস্থান্তর মৌলের বৈশিষ্ট্য", url: "https://www.youtube.com/watch?v=EgMPYgTQ1LE", order: 26 },
  { title: "অধ্যায় ৩ — অবস্থান্তর মৌলের বৈশিষ্ট্য (বিস্তারিত)", url: "https://www.youtube.com/watch?v=iYusrviqauc", order: 27 },
  { title: "অধ্যায় ৩ — অবস্থান্তর মৌলের বৈশিষ্ট্য: রঙিন যৌগ, চৌম্বক ধর্ম, প্রভাবন ধর্ম", url: "https://www.youtube.com/watch?v=CM1ZUe70UE0", order: 28 },
  { title: "অধ্যায় ৩ — পারমাণবিক ব্যাসার্ধ ও ইলেকট্রন আসক্তি", url: "https://www.youtube.com/watch?v=_UhVxeJWYVI", order: 29 },
  { title: "অধ্যায় ৩ — আয়নিকরণ শক্তি ও তড়িৎ ঋণাত্মকতা", url: "https://www.youtube.com/watch?v=iNfQeTsaOvk", order: 30 },
  { title: "অধ্যায় ৩ — মৌলের পর্যায়বৃত্ত ধর্মসমূহ (সামগ্রিক)", url: "https://www.youtube.com/watch?v=nEi0IiSOpaM", order: 31 },
  { title: "অধ্যায় ৩ — মৌলের অক্সাইডের প্রকৃতি", url: "https://www.youtube.com/watch?v=QfbFMrpynBQ", order: 32 },
  { title: "অধ্যায় ৩ — সমযোজী বন্ধন গঠন ও অরবিটাল অধিক্রমণ", url: "https://www.youtube.com/watch?v=kz1-pkA-Rxk", order: 33 },
  { title: "অধ্যায় ৩ — সংকরণ: sp সংকরণ", url: "https://www.youtube.com/watch?v=aERCjTV8wJo", order: 34 },
  { title: "অধ্যায় ৩ — সংকরণ: sp², sp³ সংকরণ", url: "https://www.youtube.com/watch?v=H7DP96WM8Tc", order: 35 },
  { title: "অধ্যায় ৩ — সংকরণ: sp³d, sp³d², sp³d³ সংকরণ", url: "https://www.youtube.com/watch?v=MwBwFk9Jv9Y", order: 36 },
  { title: "অধ্যায় ৩ — সংকরণ নির্ণয়ের শর্টকাট ও অণুর আকৃতি", url: "https://www.youtube.com/watch?v=7mviAjXA3YI", order: 37 },
  { title: "অধ্যায় ৩ — অণুর আকৃতিতে মুক্তজোড় ইলেকট্রনের প্রভাব", url: "https://www.youtube.com/watch?v=hPp5_Y5axJA", order: 38 },
  { title: "অধ্যায় ৩ — সন্নিবেশ সমযোজী বন্ধন", url: "https://www.youtube.com/watch?v=pglsJs1iKg8", order: 39 },
  { title: "অধ্যায় ৩ — পোলারায়ন ও ফাজানের নীতি", url: "https://www.youtube.com/watch?v=k67Wyb1JROg", order: 40 },
  { title: "অধ্যায় ৩ — পোলারন ও ভ্যান্ডার ওয়ালস বল", url: "https://www.youtube.com/watch?v=HB3BXjsf9UM", order: 41 },
  { title: "অধ্যায় ৩ — হাইড্রোজেন বন্ধন (Hydrogen Bond)", url: "https://www.youtube.com/watch?v=hguIXid-NL8", order: 42 },
  { title: "অধ্যায় ৩ — অজৈব যৌগের নামকরণ", url: "https://www.youtube.com/watch?v=9dQC9_ygq2A", order: 43 },
  { title: "অধ্যায় ৪ — রাসায়নিক পরিবর্তন: সাজেশন ভিডিও", url: "https://www.youtube.com/watch?v=Jg-86ID61GE", order: 44 },
  { title: "অধ্যায় ৪ — গ্রিন কেমিস্ট্রি ও এটম ইকোনমি", url: "https://www.youtube.com/watch?v=ZJew8hCtIXs", order: 45 },
  { title: "অধ্যায় ৪ — একমুখী বিক্রিয়া, উভমুখী বিক্রিয়া ও বিক্রিয়ার হার", url: "https://www.youtube.com/watch?v=Z4uY5JWspws", order: 46 },
  { title: "অধ্যায় ৪ — বিক্রিয়ার হার সংক্রান্ত সমস্যাবলি ও প্রভাবক বিষয়", url: "https://www.youtube.com/watch?v=5R8KC5l7mZs", order: 47 },
  { title: "অধ্যায় ৪ — সক্রিয়ণ শক্তি ও আরহেনিয়াস সমীকরণ", url: "https://www.youtube.com/watch?v=dkDOc32fxxo", order: 48 },
  { title: "অধ্যায় ৪ — প্রভাবক ও এর প্রকারভেদ (Catalyst & Classification)", url: "https://www.youtube.com/watch?v=b1pnEXYjeqc", order: 49 },
  { title: "অধ্যায় ৪ — রাসায়নিক সাম্যাবস্থা ও লা শাতেলিয়ারের নীতি", url: "https://www.youtube.com/watch?v=KjKnk9fOJJQ", order: 50 },
  { title: "অধ্যায় ৪ — ভর ক্রিয়া সূত্র, Kp ও Kc এর একক", url: "https://www.youtube.com/watch?v=2zUrcSUCS-Q", order: 51 },
  { title: "অধ্যায় ৪ — Kp ও Kc এর গাণিতিক রাশিমালা প্রতিপাদন", url: "https://www.youtube.com/watch?v=BmTMe9J3-vA", order: 52 },
  { title: "অধ্যায় ৪ — Kp ও Kc এর গাণিতিক সমস্যাবলি", url: "https://www.youtube.com/watch?v=l9CoPJrG8vQ", order: 53 },
  { title: "অধ্যায় ৪ — Kp-Kc সম্পর্ক, পানির আয়নিক গুণফল, pH স্কেল", url: "https://www.youtube.com/watch?v=B7jS8e5yAFs", order: 54 },
  { title: "অধ্যায় ৪ — pH এর গাণিতিক সমস্যাবলি ও বাফার দ্রবণ", url: "https://www.youtube.com/watch?v=VIK-BogLxqA", order: 55 },
  { title: "অধ্যায় ৪ — বাফার দ্রবণের গাণিতিক সমস্যাবলি-১", url: "https://www.youtube.com/watch?v=Da5KR18oS5Y", order: 56 },
  { title: "অধ্যায় ৪ — বাফার দ্রবণের গাণিতিক সমস্যাবলি-২", url: "https://www.youtube.com/watch?v=DPe-fVhd8ow", order: 57 },
  { title: "অধ্যায় ৪ — বিক্রিয়া তাপ ও বিভিন্ন ধরনের বিক্রিয়া তাপ", url: "https://www.youtube.com/watch?v=mEOPeYO7hTM", order: 58 },
  { title: "অধ্যায় ৪ — ল্যাভয়সিয়ে-লাপ্লাসের সূত্র ও হেসের সূত্র", url: "https://www.youtube.com/watch?v=Vde3PlJS9hw", order: 59 },
  { title: "অধ্যায় ৪ — তাপ রসায়নের গাণিতিক সমস্যাবলি", url: "https://www.youtube.com/watch?v=M4sKr4V-K9w", order: 60 },
  { title: "অধ্যায় ৫ — কর্মমুখী রসায়ন: সাজেশন ভিডিও", url: "https://www.youtube.com/watch?v=19Cpjz0f2BU", order: 61 },
  { title: "অধ্যায় ৫ — খাদ্য নিরাপত্তা ও রসায়ন (Food Security and Chemistry)", url: "https://www.youtube.com/watch?v=yDeMKTETv-M", order: 62 },
  { title: "অধ্যায় ৫ — প্রিজারভেটিভস ও খাদ্য সংরক্ষণ কৌশল", url: "https://www.youtube.com/watch?v=J0-JmVk02_k", order: 63 },
  { title: "অধ্যায় ৫ — কৌটাজাত করণ প্রণালি (Canning Process)", url: "https://www.youtube.com/watch?v=heC4vX20LbE", order: 64 },
  { title: "অধ্যায় ৫ — সাসপেনশন ও কোয়াগুলেশন", url: "https://www.youtube.com/watch?v=SgCkV3sVcNo", order: 65 },
  { title: "অধ্যায় ৫ — কলয়েডের ধারণা ও দুধের শতকরা সংযুক্তি", url: "https://www.youtube.com/watch?v=MbR_tN1kvNk", order: 66 },
  { title: "অধ্যায় ৫ — দুধ থেকে মাখন পৃথকীকরণ ও ঘি উৎপাদন", url: "https://www.youtube.com/watch?v=irWhoP5QD54", order: 67 },
  { title: "অধ্যায় ৫ — টয়লেট্রিজ ও পারফিউমারি-১", url: "https://www.youtube.com/watch?v=0fT7_hkPbiI", order: 68 },
  { title: "অধ্যায় ৫ — টয়লেট্রিজ ও পারফিউমারি-২", url: "https://www.youtube.com/watch?v=KdwYkrLxEH4", order: 69 },
  { title: "অধ্যায় ৫ — গ্লাস ক্লিনার ও টয়লেট ক্লিনার প্রস্তুতি", url: "https://www.youtube.com/watch?v=9NB44nyAjS8", order: 70 },
  { title: "অধ্যায় ৫ — টয়লেট ক্লিনারে কস্টিক সোডা ও গ্লাস ক্লিনারে অ্যামোনিয়া ব্যবহারের কারণ", url: "https://www.youtube.com/watch?v=M756LeLcR80", order: 71 },
];

const chemDescription = `<div style="font-family:inherit;line-height:1.9;color:inherit;">
<h3 style="font-size:1.15rem;font-weight:700;color:var(--accent-teal);margin-bottom:.8rem;border-bottom:2px solid rgba(0,224,176,.2);padding-bottom:.5rem;">📘 কোর্স পরিচিতি</h3>
<p style="margin-bottom:1.5rem;">এইচএসসি রসায়ন ১ম পত্রের এই কোর্সটি একাদশ ও দ্বাদশ শ্রেণির বিজ্ঞান বিভাগের শিক্ষার্থীদের জন্য প্রস্তুত। NCTB সিলেবাসের সকল অধ্যায় বিস্তারিতভাবে আলোচনা করা হয়েছে।</p>
<h3 style="font-size:1.15rem;font-weight:700;color:var(--accent-teal);margin-bottom:1rem;border-bottom:2px solid rgba(0,224,176,.2);padding-bottom:.5rem;">📚 কোর্সের সিলেবাস</h3>
<table style="width:100%;border-collapse:collapse;margin-bottom:1.5rem;font-size:.92rem;">
  <thead><tr style="background:rgba(0,224,176,.08);border-bottom:2px solid rgba(0,224,176,.2);">
    <th style="padding:.7rem 1rem;text-align:left;font-weight:700;color:var(--accent-teal);">অধ্যায়</th>
    <th style="padding:.7rem 1rem;text-align:left;font-weight:700;color:var(--accent-teal);">বিষয়বস্তু</th>
    <th style="padding:.7rem 1rem;text-align:left;font-weight:700;color:var(--accent-teal);">ভিডিও</th>
  </tr></thead>
  <tbody>
    <tr style="border-bottom:1px solid rgba(0,224,176,.1);"><td style="padding:.6rem 1rem;font-weight:700;">অধ্যায় ১</td><td style="padding:.6rem 1rem;">ল্যাবরেটরির নিরাপদ ব্যবহার — মোল, ঘনমাত্রা, পল বুঙ্গি ব্যালান্স</td><td style="padding:.6rem 1rem;color:var(--accent-teal);font-weight:700;">৬টি</td></tr>
    <tr style="border-bottom:1px solid rgba(0,224,176,.1);"><td style="padding:.6rem 1rem;font-weight:700;">অধ্যায় ২</td><td style="padding:.6rem 1rem;">গুণগত রসায়ন — পরমাণু মডেল, কোয়ান্টাম সংখ্যা, ইলেকট্রন বিন্যাস, দ্রাব্যতা</td><td style="padding:.6rem 1rem;color:var(--accent-teal);font-weight:700;">১৪টি</td></tr>
    <tr style="border-bottom:1px solid rgba(0,224,176,.1);"><td style="padding:.6rem 1rem;font-weight:700;">অধ্যায় ৩</td><td style="padding:.6rem 1rem;">পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন — সংকরণ, হাইড্রোজেন বন্ধন, নামকরণ</td><td style="padding:.6rem 1rem;color:var(--accent-teal);font-weight:700;">২৩টি</td></tr>
    <tr style="border-bottom:1px solid rgba(0,224,176,.1);"><td style="padding:.6rem 1rem;font-weight:700;">অধ্যায় ৪</td><td style="padding:.6rem 1rem;">রাসায়নিক পরিবর্তন — সাম্যাবস্থা, pH, বাফার, তাপ রসায়ন, হেসের সূত্র</td><td style="padding:.6rem 1rem;color:var(--accent-teal);font-weight:700;">১৭টি</td></tr>
    <tr><td style="padding:.6rem 1rem;font-weight:700;">অধ্যায় ৫</td><td style="padding:.6rem 1rem;">কর্মমুখী রসায়ন — খাদ্য নিরাপত্তা, কলয়েড, টয়লেট্রিজ, পারফিউমারি</td><td style="padding:.6rem 1rem;color:var(--accent-teal);font-weight:700;">১১টি</td></tr>
  </tbody>
</table>
<h3 style="font-size:1.15rem;font-weight:700;color:var(--accent-teal);margin-bottom:.8rem;border-bottom:2px solid rgba(0,224,176,.2);padding-bottom:.5rem;">🏆 ScholarSphere-এ কী পাবেন?</h3>
<ul style="list-style:none;padding:0;display:flex;flex-direction:column;gap:.4rem;">
  <li>📹 ৭১টি ভিডিও লেকচার — অধ্যায়ভিত্তিক, যেকোনো সময়</li>
  <li>📝 অনলাইন MCQ পরীক্ষা — অটো-মার্কিং ও বিস্তারিত ব্যাখ্যা</li>
  <li>🔒 একবার ভর্তি হলে আজীবন অ্যাক্সেস</li>
</ul>
</div>`.trim();

async function seedChemistry() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅ Connected to MongoDB");

    const teacher = await User.findOne({ email: "tanvir@ss.com" });

    // Remove HSC 2027 course
    const removed = await Course.deleteOne({ title: /HSC.*2027.*Basic/i });
    if (removed.deletedCount > 0) console.log("🗑️  Removed HSC 2027 Basic to Advanced course");
    else console.log("ℹ️  HSC 2027 course not found (already removed)");

    // Create/update Chemistry course
    let chem = await Course.findOne({ title: "Chemistry - 1st Paper (HSC)" });
    if (!chem) {
      chem = new Course({
        title: "Chemistry - 1st Paper (HSC)",
        classType: "HSC",
        price: 3500,
        discountedPrice: 2499,
        overview: "HSC রসায়ন ১ম পত্রের সম্পূর্ণ কোর্স। ৫টি অধ্যায়ের ৭১টি ভিডিও লেকচার, MCQ পরীক্ষা সহ।",
        description: chemDescription,
        instructors: teacher ? [teacher._id] : [],
        facebookGroupVideos: chemVideos,
        lectureNumber: chemVideos.length,
        faq: [
          { question: "কোর্সটি কত দিনের জন্য অ্যাক্সেস পাবো?", answer: "একবার ভর্তি হলে সারাজীবনের জন্য অ্যাক্সেস পাবেন।" },
          { question: "মোবাইলে ক্লাস করা যাবে?", answer: "হ্যাঁ। যেকোনো ডিভাইস থেকে ক্লাস করা সম্ভব।" },
        ]
      });
      await chem.save();
      console.log(`📚 Created Chemistry course with ${chemVideos.length} lectures`);
    } else {
      chem.facebookGroupVideos = chemVideos;
      chem.description = chemDescription;
      chem.lectureNumber = chemVideos.length;
      if (teacher && !chem.instructors.includes(teacher._id)) chem.instructors = [teacher._id];
      await chem.save();
      console.log(`📚 Updated Chemistry course with ${chemVideos.length} lectures`);
    }

    console.log("\n✅ Done! Chemistry - 1st Paper (HSC) seeded.");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

seedChemistry();
