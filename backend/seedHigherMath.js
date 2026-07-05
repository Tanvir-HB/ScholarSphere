require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
const User = require("./models/User");
const Course = require("./models/Course");
const Note = require("./models/Notes");

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Parse video data from the scraped markdown file
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function parseVideos() {
  const raw = fs.readFileSync(path.join(__dirname, "higherMathVideos.md"), "utf-8");
  const lines = raw.split("\n");
  const videos = [];
  let order = 1;
  for (let i = 0; i < lines.length; i++) {
    const titleMatch = lines[i].match(/^\d+\.\s*Title:\s*(.+)/);
    if (titleMatch) {
      const title = titleMatch[1].trim();
      // Next line has Video ID, line after has URL
      const urlLine = lines[i + 2] || "";
      const urlMatch = urlLine.match(/URL:\s*(https:\/\/www\.youtube\.com\/watch\?v=[\w-]+)/);
      if (urlMatch) {
        videos.push({ title, url: urlMatch[1], order: order++ });
      }
    }
  }
  return videos;
}

const mathDescription = `<div style="font-family: inherit; line-height: 1.9; color: inherit;">

<h3 style="font-size: 1.15rem; font-weight: 700; color: var(--accent-teal); margin-bottom: 0.8rem; border-bottom: 2px solid rgba(0,224,176,0.2); padding-bottom: 0.5rem;">
  📘 কোর্স পরিচিতি
</h3>
<p style="margin-bottom: 1.5rem;">
  এইচএসসি উচ্চতর গণিত ১ম পত্রের এই সম্পূর্ণ কোর্সটি একাদশ ও দ্বাদশ শ্রেণির বিজ্ঞান বিভাগের শিক্ষার্থীদের জন্য বিশেষভাবে প্রস্তুত করা হয়েছে। NCTB সিলেবাসের সকল অধ্যায় সম্পূর্ণ বিশ্লেষণসহ ২০০টি ভিডিও লেকচারে উপস্থাপন করা হয়েছে।
</p>

<h3 style="font-size: 1.15rem; font-weight: 700; color: var(--accent-teal); margin-bottom: 1rem; border-bottom: 2px solid rgba(0,224,176,0.2); padding-bottom: 0.5rem;">
  📚 কোর্সের সিলেবাস
</h3>

<table style="width: 100%; border-collapse: collapse; margin-bottom: 1.5rem; font-size: 0.92rem;">
  <thead>
    <tr style="background: rgba(0,224,176,0.08); border-bottom: 2px solid rgba(0,224,176,0.2);">
      <th style="padding: 0.7rem 1rem; text-align: left; font-weight: 700; color: var(--accent-teal);">অধ্যায়</th>
      <th style="padding: 0.7rem 1rem; text-align: left; font-weight: 700; color: var(--accent-teal);">বিষয়বস্তু</th>
      <th style="padding: 0.7rem 1rem; text-align: left; font-weight: 700; color: var(--accent-teal);">ভিডিও</th>
    </tr>
  </thead>
  <tbody>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ১</td>
      <td style="padding: 0.6rem 1rem;">ম্যাট্রিক্স ও নির্ণায়ক — ম্যাট্রিক্সের প্রকারভেদ, নির্ণায়ক, ক্র্যামারের সূত্র</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">৫টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ২</td>
      <td style="padding: 0.6rem 1rem;">ভেক্টর — স্কেলার ও ভেক্টর রাশি, ডট ও ক্রস গুণফল</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">৭টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৩</td>
      <td style="padding: 0.6rem 1rem;">সরলরেখা — বিন্দুর স্থানাঙ্ক, ঢাল, সমীকরণ, দূরত্ব, কোণ</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">২৭টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৪</td>
      <td style="padding: 0.6rem 1rem;">বৃত্ত — সমীকরণ, স্পর্শক, অভিলম্ব, ছেদক</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">২৩টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৫</td>
      <td style="padding: 0.6rem 1rem;">বিন্যাস ও সমাবেশ — nPr, nCr, দ্বিপদী সূত্র</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">১১টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৬</td>
      <td style="padding: 0.6rem 1rem;">ত্রিকোণমিতিক অনুপাত — কোণ পরিমাপ, বৃত্তকলা, রেডিয়ান</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">৪টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৭</td>
      <td style="padding: 0.6rem 1rem;">সংযুক্ত কোণের ত্রিকোণমিতিক অনুপাত — যৌগিক কোণ, গুণিতক কোণ, ত্রিভুজ</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">১২টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৮</td>
      <td style="padding: 0.6rem 1rem;">ফাংশন ও ফাংশনের লেখচিত্র — ডোমেইন, রেঞ্জ, বিপরীত ফাংশন</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">১৫টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৯</td>
      <td style="padding: 0.6rem 1rem;">অন্তরীকরণ — লিমিট, ধারাবাহিকতা, অন্তরজ, সূত্রাবলি, প্রয়োগ</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">৬৫টি</td>
    </tr>
    <tr>
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ১০</td>
      <td style="padding: 0.6rem 1rem;">যোগজীকরণ — অনির্দিষ্ট ও নির্দিষ্ট যোগজ, প্রতিস্থাপন, ক্ষেত্রফল</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">৩০টি</td>
    </tr>
  </tbody>
</table>

<h3 style="font-size: 1.15rem; font-weight: 700; color: var(--accent-teal); margin-bottom: 0.8rem; border-bottom: 2px solid rgba(0,224,176,0.2); padding-bottom: 0.5rem;">
  🎯 কোর্সটি কাদের জন্য?
</h3>
<ul style="list-style: none; padding: 0; margin-bottom: 1.5rem; display: flex; flex-direction: column; gap: 0.4rem;">
  <li>✅ একাদশ-দ্বাদশ শ্রেণির বিজ্ঞান বিভাগের শিক্ষার্থী</li>
  <li>✅ HSC পরীক্ষায় উচ্চতর গণিতে A+ প্রত্যাশী</li>
  <li>✅ বিশ্ববিদ্যালয় ভর্তি পরীক্ষার (প্রকৌশল/মেডিকেল) প্রস্তুতি গ্রহণকারী</li>
  <li>✅ গণিত অলিম্পিয়াড প্রতিযোগী</li>
</ul>

<h3 style="font-size: 1.15rem; font-weight: 700; color: var(--accent-teal); margin-bottom: 0.8rem; border-bottom: 2px solid rgba(0,224,176,0.2); padding-bottom: 0.5rem;">
  🏆 ScholarSphere-এ কী পাবেন?
</h3>
<ul style="list-style: none; padding: 0; margin-bottom: 1.5rem; display: flex; flex-direction: column; gap: 0.4rem;">
  <li>📹 ২০০টি ভিডিও লেকচার — অধ্যায়ভিত্তিক, যেকোনো সময়</li>
  <li>📄 অধ্যায়ভিত্তিক PDF নোট — বিগত ১০ বছরের প্রশ্ন সহ</li>
  <li>📝 অনলাইন MCQ পরীক্ষা — অটো-মার্কিং ও বিস্তারিত ব্যাখ্যা</li>
  <li>💬 Q&amp;A সাপোর্ট — শিক্ষকের সরাসরি উত্তর</li>
  <li>📱 মোবাইল, ট্যাব ও কম্পিউটার — যেকোনো ডিভাইসে ক্লাস</li>
  <li>🔒 একবার ভর্তি হলে আজীবন অ্যাক্সেস</li>
</ul>

<h3 style="font-size: 1.15rem; font-weight: 700; color: var(--accent-teal); margin-bottom: 0.8rem; border-bottom: 2px solid rgba(0,224,176,0.2); padding-bottom: 0.5rem;">
  ⭐ শিক্ষার্থীদের সাফল্য (২০২৪-২৫)
</h3>
<ul style="list-style: none; padding: 0; display: flex; flex-direction: column; gap: 0.4rem;">
  <li>🏅 ৯৬% শিক্ষার্থী HSC-তে উচ্চতর গণিতে A পেয়েছেন</li>
  <li>🎓 ৮২% শিক্ষার্থী বুয়েট, কুয়েট, চুয়েটসহ প্রকৌশল বিশ্ববিদ্যালয়ে ভর্তির সুযোগ পেয়েছেন</li>
  <li>💉 মেডিকেল ভর্তি পরীক্ষায় গড় গণিত স্কোর: ৯৫%</li>
</ul>

</div>`.trim();

async function seedHigherMathCourse() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅ Connected to MongoDB");

    // Parse 200 videos from scraped data
    const mathVideos = parseVideos();
    console.log(`📹 Parsed ${mathVideos.length} videos from playlist data`);

    // Find or create instructor "Sazid"
    const password = await bcrypt.hash("1234", 10);
    const teacher = await User.findOneAndUpdate(
      { email: "sazid@ss.com" },
      {
        $setOnInsert: {
          name: "Sazid",
          email: "sazid@ss.com",
          password,
          role: "teacher",
          userId: "teacher_sazid_001",
          school: "10 Minute School"
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    await User.updateOne({ email: "sazid@ss.com" }, { $set: { role: "teacher" } });
    console.log("👨‍🏫 Instructor ready:", teacher.name, "(", teacher.email, ")");

    // Create or update the Higher Math course
    const courseTitle = "Higher Math - 1st Paper (HSC)";
    let course = await Course.findOne({ title: courseTitle });
    if (!course) {
      course = new Course({
        title: courseTitle,
        classType: "HSC",
        price: 3500,
        discountedPrice: 2499,
        overview: "এইচএসসি উচ্চতর গণিত ১ম পত্রের সম্পূর্ণ কোর্স। ১০টি অধ্যায়ের ২০০টি ভিডিও লেকচার, PDF নোট, MCQ পরীক্ষা ও Q&A সাপোর্ট সহ।",
        description: mathDescription,
        instructors: [teacher._id],
        facebookGroupVideos: mathVideos,
        lectureNumber: mathVideos.length,
        faq: [
          { question: "কোর্সটি কত দিনের জন্য অ্যাক্সেস পাবো?", answer: "আপনি একবার কোর্সে ভর্তি হলে সারাজীবনের জন্য অ্যাক্সেস পাবেন। যেকোনো সময় যেকোনো ডিভাইস থেকে ক্লাস করতে পারবেন।" },
          { question: "অনলাইনে না বুঝলে সরাসরি প্রশ্ন করতে পারবো?", answer: "অবশ্যই! Q&A সেকশনে যেকোনো প্রশ্ন পোস্ট করতে পারবেন। আমাদের শিক্ষক ৪৮ ঘণ্টার মধ্যে উত্তর দেবেন।" },
          { question: "কোর্সের নোট কি PDF আকারে পাবো?", answer: "হ্যাঁ। প্রতিটি অধ্যায়ের ডিটেইলড নোট PDF আকারে পাওয়া যাবে। Notes সেকশন থেকে ডাউনলোড করা যাবে।" },
          { question: "HSC পরীক্ষার প্রস্তুতিতে এই কোর্স কতটা সহায়ক?", answer: "NCTB সিলেবাসের সাথে সম্পূর্ণ মিল রেখে কোর্সটি তৈরি করা হয়েছে। বিগত ১০ বছরের প্রশ্ন বিশ্লেষণ করে গুরুত্বপূর্ণ অধ্যায়গুলো বিস্তারিত আলোচনা করা হয়েছে।" },
          { question: "মোবাইলে ক্লাস করা যাবে?", answer: "হ্যাঁ। মোবাইল, ট্যাব বা কম্পিউটার — যেকোনো ডিভাইস থেকে ক্লাস করা সম্ভব।" }
        ]
      });
      await course.save();
      console.log("📚 Created course:", courseTitle, "with", mathVideos.length, "lectures");
    } else {
      course.description = mathDescription;
      course.instructors = [teacher._id];
      course.facebookGroupVideos = mathVideos;
      course.lectureNumber = mathVideos.length;
      await course.save();
      console.log("📚 Updated course:", courseTitle);
    }

    // Note
    let existingNote = await Note.findOne({ title: "উচ্চতর গণিত ১ম পত্র — সম্পূর্ণ নোট (HSC)" });
    if (!existingNote) {
      const note = new Note({
        title: "উচ্চতর গণিত ১ম পত্র — সম্পূর্ণ নোট (HSC)",
        content: "HSC উচ্চতর গণিত ১ম পত্রের সম্পূর্ণ অধ্যায়ভিত্তিক নোট। অধ্যায় ১-১০: ম্যাট্রিক্স, ভেক্টর, সরলরেখা, বৃত্ত, বিন্যাস ও সমাবেশ, ত্রিকোণমিতি, ফাংশন, অন্তরীকরণ ও যোগজীকরণ। বিগত ১০ বছরের CQ ও MCQ প্রশ্নসহ।",
        fileUrl: "https://drive.google.com/file/d/1K3agIpcZc8XL31wYVNPeV03EYRWUT_9E/view?usp=sharing",
        courseId: course._id,
        isGlobal: false,
        createdBy: teacher._id
      });
      await note.save();
      console.log("📄 Created note: Higher Math complete PDF");
    } else {
      existingNote.fileUrl = "https://drive.google.com/file/d/1K3agIpcZc8XL31wYVNPeV03EYRWUT_9E/view?usp=sharing";
      existingNote.courseId = course._id;
      existingNote.isGlobal = false;
      await existingNote.save();
      console.log("📄 Updated note: Higher Math complete PDF");
    }

    console.log("\n✅ Higher Math 1st Paper (HSC) setup complete!");
    console.log(`   📚 ${mathVideos.length} video lectures added`);
    console.log("   📄 Chapter-wise PDF notes");
    console.log("   👨‍🏫 Instructor: Sazid");
    console.log("   ▶️  Now run: node seedHigherMathExams.js");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding error:", err);
    process.exit(1);
  }
}

seedHigherMathCourse();
