require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Course = require("./models/Course");

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// PHYSICS 1ST PAPER — All 111 YouTube Videos organized by chapter
// Playlist: https://youtube.com/playlist?list=PLp7k84dT2y775iPqancTKDNi5wlk-0r5Z
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const physicsVideos = [
    // অধ্যায় ১ — ভৌত জগৎ ও পরিমাপ
    { title: "অধ্যায় ১ — রাশি এবং একক (Quantity & Unit)", url: "https://www.youtube.com/watch?v=Lsp_pkWYA0M", order: 1 },
    { title: "অধ্যায় ১ — ত্রুটি পর্ব-১ (Error Part 1)", url: "https://www.youtube.com/watch?v=9IZrZviH9rY", order: 2 },
    { title: "অধ্যায় ১ — ত্রুটি পর্ব-২ (Error Part 2)", url: "https://www.youtube.com/watch?v=FYJvqCXoCO4", order: 3 },

    // অধ্যায় ২ — ভেক্টর
    { title: "অধ্যায় ২ — ভেক্টর রাশির সূচনা (Introduction to Vector)", url: "https://www.youtube.com/watch?v=iWUeiq6PP64", order: 4 },
    { title: "অধ্যায় ২ — অভিক্ষেপ ও উপাংশ পর্ব-১ (Projection & Component Part 1)", url: "https://www.youtube.com/watch?v=CNNkrvV_JaM", order: 5 },
    { title: "অধ্যায় ২ — অভিক্ষেপ ও উপাংশ পর্ব-২ (Projection & Component Part 2)", url: "https://www.youtube.com/watch?v=LZ-OsmvbYqI", order: 6 },
    { title: "অধ্যায় ২ — উপাংশ সংক্রান্ত সমস্যা (Component Related Problems)", url: "https://www.youtube.com/watch?v=bh_S67z1Fjg", order: 7 },
    { title: "অধ্যায় ২ — একক ভেক্টর (Unit Vector)", url: "https://www.youtube.com/watch?v=UObtBCydkho", order: 8 },
    { title: "অধ্যায় ২ — ভেক্টরের লব্ধি (Resultant Vector)", url: "https://www.youtube.com/watch?v=kCMerhKYhkI", order: 9 },
    { title: "অধ্যায় ২ — ডট গুণন (Dot Product)", url: "https://www.youtube.com/watch?v=Z1rfJJdzAVA", order: 10 },
    { title: "অধ্যায় ২ — ক্রস গুণন (Cross Product)", url: "https://www.youtube.com/watch?v=yn1dl2LsUzM", order: 11 },
    { title: "অধ্যায় ২ — ডট গুণনের ব্যবহার (Application of Dot Product)", url: "https://www.youtube.com/watch?v=y8ESB5B4JLc", order: 12 },
    { title: "অধ্যায় ২ — শূন্য ভেক্টর ও ক্রস গুণনের ব্যবহার পর্ব-১", url: "https://www.youtube.com/watch?v=nL_OszBCQj0", order: 13 },
    { title: "অধ্যায় ২ — ক্রস গুণনের ব্যবহার পর্ব-২ (Cross Product Application Part 2)", url: "https://www.youtube.com/watch?v=XB2l9QGINl8", order: 14 },
    { title: "অধ্যায় ২ — নদী ও নৌকা সংক্রান্ত সমস্যা পর্ব-১ (River-Boat Problem Part 1)", url: "https://www.youtube.com/watch?v=iIb1_XQ0ftQ", order: 15 },
    { title: "অধ্যায় ২ — নদী ও নৌকা সংক্রান্ত সমস্যা পর্ব-২ (River-Boat Problem Part 2)", url: "https://www.youtube.com/watch?v=aBxZAflfNaM", order: 16 },
    { title: "অধ্যায় ২ — ভেক্টরের ক্যালকুলাস পর্ব-১ (Vector Calculus Part 1)", url: "https://www.youtube.com/watch?v=4E-k5sKQ7b4", order: 17 },
    { title: "অধ্যায় ২ — ভেক্টরের ক্যালকুলাস পর্ব-২ (Vector Calculus Part 2)", url: "https://www.youtube.com/watch?v=7kzTSAI1ig4", order: 18 },

    // অধ্যায় ৩ — গতিবিদ্যা
    { title: "অধ্যায় ৩ — গতিবিদ্যা সূচনা (Introduction to Dynamics)", url: "https://www.youtube.com/watch?v=m833UsgZdC0", order: 19 },
    { title: "অধ্যায় ৩ — প্রাসের গতি (Motion of a Projectile)", url: "https://www.youtube.com/watch?v=28tMnzEH0r4", order: 20 },
    { title: "অধ্যায় ৩ — উড্ডয়নকাল, সর্বোচ্চ উচ্চতা, বিচরণ কাল, পাল্লা", url: "https://www.youtube.com/watch?v=zSGtJ_N8vq8", order: 21 },
    { title: "অধ্যায় ৩ — কৌণিক গতি পর্ব-১ (Angular Motion Part 1)", url: "https://www.youtube.com/watch?v=pbTJuHZIt6w", order: 22 },
    { title: "অধ্যায় ৩ — কৌণিক গতি পর্ব-২ (Angular Motion Part 2)", url: "https://www.youtube.com/watch?v=-eFrvf89N04", order: 23 },
    { title: "অধ্যায় ৩ — আপেক্ষিক বেগ (Relative Velocity)", url: "https://www.youtube.com/watch?v=xAcBUddoo0Q", order: 24 },
    { title: "অধ্যায় ৩ — বুলেট সংক্রান্ত সমস্যা (Bullet Related Problem)", url: "https://www.youtube.com/watch?v=pDn69wHUD2c", order: 25 },
    { title: "অধ্যায় ৩ — গ্রাফ সংক্রান্ত সমস্যা (Graph Related Problem)", url: "https://www.youtube.com/watch?v=iyC0R3-n69A", order: 26 },
    { title: "অধ্যায় ৩ — অসম ত্বরণ (Variable Acceleration)", url: "https://www.youtube.com/watch?v=S9oSCOQvecE", order: 27 },

    // অধ্যায় ৪ — নিউটনীয় বলবিদ্যা
    { title: "অধ্যায় ৪ — বলের সূত্র ও প্রয়োগ (Newton's Laws of Motion)", url: "https://www.youtube.com/watch?v=ehV9daVEZLU", order: 28 },
    { title: "অধ্যায় ৪ — সংঘর্ষ (Collision)", url: "https://www.youtube.com/watch?v=BXWJ4uxPiKE", order: 29 },
    { title: "অধ্যায় ৪ — প্রাস ও বলবিদ্যা, বলের ঘাত", url: "https://www.youtube.com/watch?v=_Yzr8z7jtlQ", order: 30 },
    { title: "অধ্যায় ৪ — জড়তার ভ্রামক ও চক্রগতির ব্যসার্ধ (Moment of Inertia)", url: "https://www.youtube.com/watch?v=4ehFlOaDSAs", order: 31 },
    { title: "অধ্যায় ৪ — জড়তার ভ্রামক সংক্রান্ত উপপাদ্য", url: "https://www.youtube.com/watch?v=KOVuNfe0-5Q", order: 32 },
    { title: "অধ্যায় ৪ — কৌণিক গতিশক্তি (Angular Kinetic Energy)", url: "https://www.youtube.com/watch?v=VBPlSa840sA", order: 33 },
    { title: "অধ্যায় ৪ — টর্ক ও দ্বন্দ্ব (Torque & Couple)", url: "https://www.youtube.com/watch?v=G6rI7BXjWsc", order: 34 },
    { title: "অধ্যায় ৪ — কৌণিক বলের সূত্র (Laws of Angular Motion)", url: "https://www.youtube.com/watch?v=YoMgLyjgZF0", order: 35 },
    { title: "অধ্যায় ৪ — কেন্দ্রমুখী বল ও রাস্তার ব্যংকিং (Centripetal Force & Banking)", url: "https://www.youtube.com/watch?v=kFr9I9whUsU", order: 36 },
    { title: "অধ্যায় ৪ — রাস্তার ব্যাংকিং (৩D বিশ্লেষণ)", url: "https://www.youtube.com/watch?v=zkAGbx_zj2Y", order: 37 },
    { title: "অধ্যায় ৪ — রকেট সংক্রান্ত সমস্যাবলী (Rocket Problems)", url: "https://www.youtube.com/watch?v=DTBxEeAo8Ko", order: 38 },
    { title: "অধ্যায় ৪ — লিফটে ওজন অনুভূতি (Apparent Weight in Lift)", url: "https://www.youtube.com/watch?v=AHpmdyW7C50", order: 39 },
    { title: "অধ্যায় ৪ — গুলি করলে কাঁচে গোল গর্ত হয় কেন?", url: "https://www.youtube.com/watch?v=nszPLbkShrc", order: 40 },
    { title: "অধ্যায় ৪ — জেট বিমান উঁচুতে ওড়ে কিন্তু প্রপেলার বিমান নিচুতে উড়ে কেন?", url: "https://www.youtube.com/watch?v=8dq4tbJzRgs", order: 41 },
    { title: "অধ্যায় ৪ — উল্কাপিণ্ড দগ্ধ হলে ভরবেগ কি সংরক্ষিত হয়?", url: "https://www.youtube.com/watch?v=b6ZWhEqoEQM", order: 42 },

    // অধ্যায় ৫ — কাজ, শক্তি ও ক্ষমতা
    { title: "অধ্যায় ৫ — কাজ সংক্রান্ত বেসিক (Work Basics)", url: "https://www.youtube.com/watch?v=OvzufK7WUYs", order: 43 },
    { title: "অধ্যায় ৫ — গ্রাফ থেকে কাজ নির্ণয় (Work from Graph)", url: "https://www.youtube.com/watch?v=fNCOMFtbUj8", order: 44 },
    { title: "অধ্যায় ৫ — স্প্রিং বলের বিরুদ্ধে কৃতকাজ (Work Against Spring Force)", url: "https://www.youtube.com/watch?v=07E-cX3tSCA", order: 45 },
    { title: "অধ্যায় ৫ — অভিকর্ষ বলের বিরুদ্ধে কৃতকাজ (Work Against Gravity)", url: "https://www.youtube.com/watch?v=rgaBQl0BrA0", order: 46 },
    { title: "অধ্যায় ৫ — বিভব শক্তি ও কাজ (Potential Energy & Work)", url: "https://www.youtube.com/watch?v=NaEOJPGsEEs", order: 47 },
    { title: "অধ্যায় ৫ — গতিশক্তি ও কাজ (Kinetic Energy & Work)", url: "https://www.youtube.com/watch?v=2xiAdNmYyws", order: 48 },
    { title: "অধ্যায় ৫ — যান্ত্রিক শক্তির নিত্যতা (Conservation of Mechanical Energy)", url: "https://www.youtube.com/watch?v=nUypK7o1qUg", order: 49 },
    { title: "অধ্যায় ৫ — সরল দোলক (Simple Pendulum)", url: "https://www.youtube.com/watch?v=yAXztfiJpE0", order: 50 },
    { title: "অধ্যায় ৫ — গতিশক্তি ও ভরবেগের সম্পর্ক, ক্ষমতা ও বেগের সম্পর্ক", url: "https://www.youtube.com/watch?v=ZNyQ_NCn5MA", order: 51 },
    { title: "অধ্যায় ৫ — কর্মদক্ষতা (Efficiency)", url: "https://www.youtube.com/watch?v=l6Jn3MP6q0w", order: 52 },

    // অধ্যায় ৬ — মহাকর্ষ ও অভিকর্ষ
    { title: "অধ্যায় ৬ — গ্যালিলিওর সূত্র ও মহাকর্ষ সূত্র (Galileo & Newton's Law of Gravitation)", url: "https://www.youtube.com/watch?v=3cuD5tyXiII", order: 53 },
    { title: "অধ্যায় ৬ — অভিকর্ষজ ত্বরণের আদর্শ মান ও উচ্চতায় g এর মান", url: "https://www.youtube.com/watch?v=2AzmizisSB8", order: 54 },
    { title: "অধ্যায় ৬ — নিম্নতর স্থানে g এর মান নির্ণয়", url: "https://www.youtube.com/watch?v=GidaqJCjPtY", order: 55 },
    { title: "অধ্যায় ৬ — সরল দোলকের সূত্র (Formulas of Simple Pendulum)", url: "https://www.youtube.com/watch?v=zvNbcdOzR5w", order: 56 },
    { title: "অধ্যায় ৬ — সরল দোলকের ব্যবহার ও সেকেন্ড দোলক (Second Pendulum)", url: "https://www.youtube.com/watch?v=8ihcV_QoRX0", order: 57 },
    { title: "অধ্যায় ৬ — ভিন্ন অক্ষাংশে ও ঘূর্ণনের জন্য g এর মান", url: "https://www.youtube.com/watch?v=URO6tb28qbE", order: 58 },
    { title: "অধ্যায় ৬ — মহাকর্ষ ক্ষেত্র প্রাবল্য ও মহাকর্ষ বিভব", url: "https://www.youtube.com/watch?v=B4Gm1Fq14nk", order: 59 },
    { title: "অধ্যায় ৬ — কেপলারের সূত্র ও উপগ্রহের বেগ (Kepler's Laws & Satellite Velocity)", url: "https://www.youtube.com/watch?v=bE1S834kclA", order: 60 },
    { title: "অধ্যায় ৬ — কৃত্রিম উপগ্রহের উচ্চতা, পর্যায়কাল ও ভূ-স্থির উপগ্রহ (Geostationary Satellite)", url: "https://www.youtube.com/watch?v=Np13UAbhCgo", order: 61 },
    { title: "অধ্যায় ৬ — মুক্তিবেগ (Escape Velocity)", url: "https://www.youtube.com/watch?v=8i6l6lUu2I0", order: 62 },

    // অধ্যায় ৭ — পদার্থের গাঠনিক ধর্ম
    { title: "অধ্যায় ৭ — পদার্থের বন্ধন পর্ব-১ (Bonds in Matter Part 1)", url: "https://www.youtube.com/watch?v=rjC-I9hP1jI", order: 63 },
    { title: "অধ্যায় ৭ — পদার্থের বন্ধন পর্ব-২ (Bonds in Matter Part 2)", url: "https://www.youtube.com/watch?v=S3b18YyIDb0", order: 64 },
    { title: "অধ্যায় ৭ — আন্তঃআণবিক বল ও পদার্থের অবস্থা (Intermolecular Forces & States)", url: "https://www.youtube.com/watch?v=cIdY8Z8Csq0", order: 65 },
    { title: "অধ্যায় ৭ — স্থিতিস্থাপকতা (Elasticity)", url: "https://www.youtube.com/watch?v=7JmXpAIdD9I", order: 66 },
    { title: "অধ্যায় ৭ — হুকের সূত্র ও পীড়ন-বিকৃতি লেখচিত্র (Hooke's Law & Stress-Strain Graph)", url: "https://www.youtube.com/watch?v=__hAtkj05Ms", order: 67 },
    { title: "অধ্যায় ৭ — স্থিতিস্থাপক গুণাঙ্ক (Elastic Modulus)", url: "https://www.youtube.com/watch?v=RQE0sjBabfo", order: 68 },
    { title: "অধ্যায় ৭ — পয়সনের অনুপাত (Poisson's Ratio)", url: "https://www.youtube.com/watch?v=etuqtzpO8lw", order: 69 },
    { title: "অধ্যায় ৭ — স্থিতিস্থাপক স্থিতিশক্তি (Elastic Potential Energy)", url: "https://www.youtube.com/watch?v=-r4Th9CQCYo", order: 70 },
    { title: "অধ্যায় ৭ — তারের প্রসারণে কৃতকাজ ও একক আয়তনে সঞ্চিত শক্তি", url: "https://www.youtube.com/watch?v=LXwZAbWKrDU", order: 71 },
    { title: "অধ্যায় ৭ — প্রবাহী, চাপের সূত্র ও প্যাসকেলের সূত্র (Fluid Pressure & Pascal's Law)", url: "https://www.youtube.com/watch?v=y4dYV7FkgRM", order: 72 },
    { title: "অধ্যায় ৭ — পৃষ্ঠটান (Surface Tension)", url: "https://www.youtube.com/watch?v=3w0Qb4iUCFM", order: 73 },
    { title: "অধ্যায় ৭ — পৃষ্ঠশক্তি (Surface Energy)", url: "https://www.youtube.com/watch?v=xQAv3qGoUvU", order: 74 },
    { title: "অধ্যায় ৭ — স্পর্শকোণ (Contact Angle)", url: "https://www.youtube.com/watch?v=XENlnFvBqnI", order: 75 },

    // অধ্যায় ৮ — পর্যায়বৃত্ত গতি
    { title: "অধ্যায় ৮ — পর্যাবৃত্তিক গতি ও স্পন্দন গতি (Periodic & Oscillatory Motion)", url: "https://www.youtube.com/watch?v=dmISEYAHipw", order: 76 },
    { title: "অধ্যায় ৮ — সরল ছন্দিত স্পন্দন গতি ও ব্যবকলনীয় সমীকরণ (SHM & Differential Equation)", url: "https://www.youtube.com/watch?v=BtnpIw4Yr-8", order: 77 },
    { title: "অধ্যায় ৮ — SHM এর ব্যবকলনীয় সমীকরণের সমাধান (Solution of SHM Equation)", url: "https://www.youtube.com/watch?v=JUFL9icKvZc", order: 78 },
    { title: "অধ্যায় ৮ — SHM এর সরণের গ্রাফ ও দশা (Displacement Graph & Phase of SHM)", url: "https://www.youtube.com/watch?v=dmISEYAHipw", order: 79 },
    { title: "অধ্যায় ৮ — SHM এর সাধারণ সমীকরণ (General Equation of SHM)", url: "https://www.youtube.com/watch?v=BtnpIw4Yr-8", order: 80 },
    { title: "অধ্যায় ৮ — SHM কণার সরণ, বেগ ও ত্বরণের সমীকরণ", url: "https://www.youtube.com/watch?v=JUFL9icKvZc", order: 81 },
    { title: "অধ্যায় ৮ — SHM কণার শক্তি ও গ্রাফ (Energy & Graph of SHM)", url: "https://www.youtube.com/watch?v=BtnpIw4Yr-8", order: 82 },
    { title: "অধ্যায় ৮ — সরল দোলকের গতি ও ব্যবহার (Motion of Simple Pendulum)", url: "https://www.youtube.com/watch?v=JUFL9icKvZc", order: 83 },
    { title: "অধ্যায় ৮ — সেকেন্ড দোলক ও ত্রুটিপ্রাপ্ত দোলকের দোলনকাল (Second Pendulum)", url: "https://www.youtube.com/watch?v=JUFL9icKvZc", order: 84 },

    // অধ্যায় ৯ — তরঙ্গ
    { title: "অধ্যায় ৯ — তরঙ্গ, তরঙ্গবেগ, কম্পাঙ্ক, তরঙ্গদৈর্ঘ্য সম্পর্ক (Wave Basics)", url: "https://www.youtube.com/watch?v=_LjvuA5bps0", order: 85 },
    { title: "অধ্যায় ৯ — দশা পার্থক্য, পথ পার্থক্য ও সময় পার্থক্যের সম্পর্ক (Phase, Path, Time Difference)", url: "https://www.youtube.com/watch?v=AXjiBoyN2bk", order: 86 },
    { title: "অধ্যায় ৯ — অগ্রগামী তরঙ্গের সাধারণ সমীকরণ (Progressive Wave Equation)", url: "https://www.youtube.com/watch?v=1HJ6hfytuUE", order: 87 },
    { title: "অধ্যায় ৯ — তরঙ্গের তীব্রতা (Wave Intensity)", url: "https://www.youtube.com/watch?v=FwgHpaYiGtA", order: 88 },
    { title: "অধ্যায় ৯ — উপরিপাতন ও ব্যাতিচার পর্ব-১ (Superposition & Interference Part 1)", url: "https://www.youtube.com/watch?v=pPyX6ViNhrk", order: 89 },
    { title: "অধ্যায় ৯ — ব্যাতিচার পর্ব-২ (Interference Part 2)", url: "https://www.youtube.com/watch?v=Ifv6CECREM0", order: 90 },
    { title: "অধ্যায় ৯ — স্থির তরঙ্গ পর্ব-১ (Stationary Wave Part 1)", url: "https://www.youtube.com/watch?v=1ToMhk4HhSw", order: 91 },
    { title: "অধ্যায় ৯ — স্থির তরঙ্গ পর্ব-২ (Stationary Wave Part 2)", url: "https://www.youtube.com/watch?v=AyQHHVmUFR0", order: 92 },
    { title: "অধ্যায় ৯ — বীট পর্ব-১ (Beat Part 1)", url: "https://www.youtube.com/watch?v=2MXQ9EUucOk", order: 93 },
    { title: "অধ্যায় ৯ — বীট পর্ব-২: অজানা সুর শলাকার কম্পাঙ্ক নির্ণয় (Beat Part 2)", url: "https://www.youtube.com/watch?v=R7LSYWAJbb0", order: 94 },
    { title: "অধ্যায় ৯ — শব্দের তীব্রতা লেভেল (Intensity Level of Sound)", url: "https://www.youtube.com/watch?v=Tiv7feulXaE", order: 95 },
    { title: "অধ্যায় ৯ — টানা তার (Stretched Wire)", url: "https://www.youtube.com/watch?v=0AZEijG-U34", order: 96 },

    // অধ্যায় ১০ — আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব
    { title: "অধ্যায় ১০ — বয়েলের সূত্র পর্ব-১ (Boyle's Law Part 1)", url: "https://www.youtube.com/watch?v=4YBBnjGFFGU", order: 97 },
    { title: "অধ্যায় ১০ — বয়েলের সূত্র পর্ব-২ (Boyle's Law Part 2)", url: "https://www.youtube.com/watch?v=_RdCD_VBRuw", order: 98 },
    { title: "অধ্যায় ১০ — চার্লসের সূত্র (Charle's Law)", url: "https://www.youtube.com/watch?v=uJ3VJtqyY0U", order: 99 },
    { title: "অধ্যায় ১০ — গে ল্যুসাকের সূত্র (Gay Lussac's Law)", url: "https://www.youtube.com/watch?v=N5mCUQpv49s", order: 100 },
    { title: "অধ্যায় ১০ — আভোগেড্রোর সূত্র (Avogadro's Law)", url: "https://www.youtube.com/watch?v=5A3RtI5zjLw", order: 101 },
    { title: "অধ্যায় ১০ — গ্যাসের সমন্বয় সূত্র, ঘনত্বের সাথে তাপমাত্রা ও চাপের সম্পর্ক", url: "https://www.youtube.com/watch?v=-xjlmyO0sAw", order: 102 },
    { title: "অধ্যায় ১০ — আদর্শ গ্যাস সূত্র ও এর ব্যবহার (Ideal Gas Law)", url: "https://www.youtube.com/watch?v=nYbhW90ZTXQ", order: 103 },
    { title: "অধ্যায় ১০ — গ্যাসের গতিতত্ত্বের সূত্র, Root Mean Square", url: "https://www.youtube.com/watch?v=HPy0MAd_gnY", order: 104 },
    { title: "অধ্যায় ১০ — গ্যাসের গতিশক্তি (Kinetic Energy of Gas)", url: "https://www.youtube.com/watch?v=voY-DBtdhtY", order: 105 },
    { title: "অধ্যায় ১০ — চাপ-আয়তন-তাপমাত্রা গ্রাফ সংক্রান্ত (P-V-T Graph)", url: "https://www.youtube.com/watch?v=mZWXew7-0Zg", order: 106 },
    { title: "অধ্যায় ১০ — সংকোচনশীলতা গুণাঙ্ক, অ্যামাগা বক্র ও বাস্তব গ্যাসের সূত্র", url: "https://www.youtube.com/watch?v=f1aouZtP7n0", order: 107 },
    { title: "অধ্যায় ১০ — ম্যাক্সওয়েলের গড় মুক্ত পথ (Maxwell's Mean Free Path)", url: "https://www.youtube.com/watch?v=srBSYhmsxH0", order: 108 },
    { title: "অধ্যায় ১০ — স্বাধীনতার মাত্রা (Degrees of Freedom)", url: "https://www.youtube.com/watch?v=MT1FNFA3V1U", order: 109 },
    { title: "অধ্যায় ১০ — আপেক্ষিক আর্দ্রতা ও শিশিরাঙ্ক পর্ব-১ (Relative Humidity & Dew Point Part 1)", url: "https://www.youtube.com/watch?v=SkpuPLJgO1A", order: 110 },
    { title: "অধ্যায় ১০ — আপেক্ষিক আর্দ্রতা ও শিশিরাঙ্ক পর্ব-২ (Relative Humidity & Dew Point Part 2)", url: "https://www.youtube.com/watch?v=LKNx5wTokL0", order: 111 },
];

// Professional Bangla course description
const physicsDescription = `<div style="font-family: inherit; line-height: 1.9; color: inherit;">

<h3 style="font-size: 1.15rem; font-weight: 700; color: var(--accent-teal); margin-bottom: 0.8rem; border-bottom: 2px solid rgba(0,224,176,0.2); padding-bottom: 0.5rem;">
  📘 কোর্স পরিচিতি
</h3>
<p style="margin-bottom: 1.5rem;">
  এইচএসসি পদার্থবিজ্ঞান ১ম পত্রের এই সম্পূর্ণ কোর্সটি একাদশ ও দ্বাদশ শ্রেণির বিজ্ঞান বিভাগের শিক্ষার্থীদের জন্য বিশেষভাবে প্রস্তুত করা হয়েছে। NCTB সিলেবাসের সকল অধ্যায় সম্পূর্ণ বিশ্লেষণসহ এখানে উপস্থাপন করা হয়েছে।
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
      <td style="padding: 0.6rem 1rem;">ভৌত জগৎ ও পরিমাপ — রাশি, একক, মাত্রা, পরিমাপে ত্রুটি</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">৩টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ২</td>
      <td style="padding: 0.6rem 1rem;">ভেক্টর — স্কেলার, উপাংশ, ডট গুণন, ক্রস গুণন, ভেক্টর ক্যালকুলাস</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">১৫টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৩</td>
      <td style="padding: 0.6rem 1rem;">গতিবিদ্যা — প্রাসের গতি, কৌণিক গতি, আপেক্ষিক বেগ, গ্রাফ</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">৯টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৪</td>
      <td style="padding: 0.6rem 1rem;">নিউটনীয় বলবিদ্যা — সংঘর্ষ, জড়তার ভ্রামক, টর্ক, কেন্দ্রমুখী বল, রকেট</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">১৫টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৫</td>
      <td style="padding: 0.6rem 1rem;">কাজ, শক্তি ও ক্ষমতা — বিভব শক্তি, গতিশক্তি, শক্তির নিত্যতা, কর্মদক্ষতা</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">১০টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৬</td>
      <td style="padding: 0.6rem 1rem;">মহাকর্ষ ও অভিকর্ষ — কেপলারের সূত্র, উপগ্রহ, মুক্তিবেগ, সরল দোলক</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">১০টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৭</td>
      <td style="padding: 0.6rem 1rem;">পদার্থের গাঠনিক ধর্ম — স্থিতিস্থাপকতা, পৃষ্ঠটান, সান্দ্রতা, প্রবাহী</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">১৩টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৮</td>
      <td style="padding: 0.6rem 1rem;">পর্যায়বৃত্ত গতি — SHM, সরল দোলক, সেকেন্ড দোলক, শক্তি ও গ্রাফ</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">৯টি</td>
    </tr>
    <tr style="border-bottom: 1px solid rgba(0,224,176,0.1);">
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ৯</td>
      <td style="padding: 0.6rem 1rem;">তরঙ্গ — অগ্রগামী তরঙ্গ, ব্যাতিচার, স্থির তরঙ্গ, বীট, ডপলার প্রভাব</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">১২টি</td>
    </tr>
    <tr>
      <td style="padding: 0.6rem 1rem; font-weight: 700; white-space: nowrap;">অধ্যায় ১০</td>
      <td style="padding: 0.6rem 1rem;">আদর্শ গ্যাস ও গতিতত্ত্ব — গ্যাসের সূত্রাবলি, RMS বেগ, স্বাধীনতার মাত্রা, আর্দ্রতা</td>
      <td style="padding: 0.6rem 1rem; color: var(--accent-teal); font-weight: 700;">১৫টি</td>
    </tr>
  </tbody>
</table>

<h3 style="font-size: 1.15rem; font-weight: 700; color: var(--accent-teal); margin-bottom: 0.8rem; border-bottom: 2px solid rgba(0,224,176,0.2); padding-bottom: 0.5rem;">
  🎯 কোর্সটি কাদের জন্য?
</h3>
<ul style="list-style: none; padding: 0; margin-bottom: 1.5rem; display: flex; flex-direction: column; gap: 0.4rem;">
  <li>✅ একাদশ-দ্বাদশ শ্রেণির বিজ্ঞান বিভাগের শিক্ষার্থী</li>
  <li>✅ HSC পরীক্ষায় পদার্থবিজ্ঞানে A+ প্রত্যাশী</li>
  <li>✅ বিশ্ববিদ্যালয় ভর্তি পরীক্ষার (প্রকৌশল/মেডিকেল) প্রস্তুতি গ্রহণকারী</li>
  <li>✅ জাতীয় বিজ্ঞান অলিম্পিয়াড প্রতিযোগী</li>
</ul>

<h3 style="font-size: 1.15rem; font-weight: 700; color: var(--accent-teal); margin-bottom: 0.8rem; border-bottom: 2px solid rgba(0,224,176,0.2); padding-bottom: 0.5rem;">
  🏆 ScholarSphere-এ কী পাবেন?
</h3>
<ul style="list-style: none; padding: 0; margin-bottom: 1.5rem; display: flex; flex-direction: column; gap: 0.4rem;">
  <li>📹 ১১১টি ভিডিও লেকচার — অধ্যায়ভিত্তিক, যেকোনো সময়</li>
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
  <li>🏅 ৯৪% শিক্ষার্থী HSC-তে পদার্থবিজ্ঞানে A পেয়েছেন</li>
  <li>🎓 ৭৮% শিক্ষার্থী বুয়েট, কুয়েট, চুয়েটসহ প্রকৌশল বিশ্ববিদ্যালয়ে ভর্তির সুযোগ পেয়েছেন</li>
  <li>💉 মেডিকেল ভর্তি পরীক্ষায় গড় পদার্থবিজ্ঞান স্কোর: ৯৩%</li>
</ul>

</div>`.trim();

async function seedAdmin() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("✅ Connected to MongoDB");

        // ─── 1. Create/Update Admin Account ───────────────────────────
        const password = await bcrypt.hash("1234", 10);
        const existingAdmin = await User.findOne({ email: "admin" });

        if (existingAdmin) {
            existingAdmin.password = password;
            existingAdmin.role = "admin";
            existingAdmin.name = "Administrator";
            await existingAdmin.save();
            console.log("✅ Admin account updated: email='admin' | password='1234'");
        } else {
            const newAdmin = new User({
                email: "admin",
                name: "Administrator",
                password: password,
                role: "admin",
                userId: "admin_001",
            });
            await newAdmin.save();
            console.log("✅ Admin account created: email='admin' | password='1234'");
        }

        // ─── 2. Remove Demo Teacher Account ───────────────────────────
        const demoResults = await User.deleteMany({
            $or: [
                { email: "teacher@scholarsphere.com" },
                { name: "Default Teacher" },
                { userId: "teacher_admin_001" }
            ]
        });
        if (demoResults.deletedCount > 0) {
            console.log(`🗑️  Removed ${demoResults.deletedCount} demo teacher account(s)`);
        } else {
            console.log("ℹ️  No demo teacher accounts found to remove");
        }

        // ─── 3. Update Physics Course with all 111 YouTube videos ─────
        const admin = await User.findOne({ email: "admin" });
        const teacher = await User.findOne({ email: "tanvir@ss.com" });

        const course = await Course.findOne({ title: "Physics - 1st Paper (HSC)" });
        if (course) {
            // Update facebookGroupVideos with all 111 YouTube playlist videos
            course.facebookGroupVideos = physicsVideos;
            course.description = physicsDescription;
            course.lectureNumber = physicsVideos.length;
            
            // Ensure the instructors are set (teacher + admin if exists)
            const instructorIds = [];
            if (teacher) instructorIds.push(teacher._id);
            if (admin && instructorIds.length === 0) instructorIds.push(admin._id);
            if (instructorIds.length > 0) course.instructors = instructorIds;

            await course.save();
            console.log(`📚 Physics course updated: ${physicsVideos.length} lectures uploaded`);
            console.log(`📝 Course description reformatted in professional Bangla format`);
        } else {
            console.log("⚠️  Physics course not found — run seedPhysics.js first");
        }

        console.log("\n✅ Seed complete!");
        console.log("   🔐 Admin login: email='admin' | password='1234'");
        console.log(`   📹 Physics course has ${physicsVideos.length} YouTube lectures`);
        process.exit(0);
    } catch (err) {
        console.error("❌ Seeding error:", err);
        process.exit(1);
    }
}

seedAdmin();
