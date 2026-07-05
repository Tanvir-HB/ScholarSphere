require("dotenv").config();
const mongoose = require("mongoose");
const Course = require("./models/Course");
const Exam = require("./models/Exam");

const mathExams = [
  {
    title: "উচ্চতর গণিত ১ম পত্র — অধ্যায় ১: ম্যাট্রিক্স ও নির্ণায়ক MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "2×2 একক ম্যাট্রিক্সের নির্ণায়কের মান কত?", options: ["0", "1", "2", "-1"], correctOption: 1, marks: 1 },
      { questionText: "একটি বর্গ ম্যাট্রিক্স A এর |A| = 0 হলে A কে কী বলা হয়?", options: ["একক ম্যাট্রিক্স", "ব্যাতিক্রমী ম্যাট্রিক্স", "ত্রিকোণাকার ম্যাট্রিক্স", "তির্যক ম্যাট্রিক্স"], correctOption: 1, marks: 1 },
      { questionText: "A = [[a, b], [c, d]] হলে |A| = ?", options: ["ac - bd", "ad - bc", "ab - cd", "ad + bc"], correctOption: 1, marks: 1 },
      { questionText: "ক্র্যামারের সূত্র ব্যবহার করা যায় যখন —", options: ["নির্ণায়ক = 0", "নির্ণায়ক ≠ 0", "ম্যাট্রিক্স আয়তাকার", "যেকোনো সময়"], correctOption: 1, marks: 1 },
      { questionText: "A^T কী নির্দেশ করে?", options: ["A এর বিপরীত", "A এর ট্রান্সপোজ", "A এর নির্ণায়ক", "A এর অ্যাডজয়েন্ট"], correctOption: 1, marks: 1 },
      { questionText: "দুটি ম্যাট্রিক্সের গুণফল সম্ভব যখন প্রথমটির —", options: ["সারি = দ্বিতীয়টির সারি", "কলাম = দ্বিতীয়টির সারি", "কলাম = দ্বিতীয়টির কলাম", "সারি = দ্বিতীয়টির কলাম"], correctOption: 1, marks: 1 },
      { questionText: "(AB)^T = ?", options: ["A^T B^T", "B^T A^T", "AB", "(AB)^-1"], correctOption: 1, marks: 1 },
      { questionText: "A^(-1) = (1/|A|) × ?", options: ["A", "A^T", "adj(A)", "|A|"], correctOption: 2, marks: 1 },
      { questionText: "নিচের কোনটি প্রতিসম ম্যাট্রিক্সের শর্ত?", options: ["A = -A^T", "A = A^T", "A = A^(-1)", "|A| = 1"], correctOption: 1, marks: 1 },
      { questionText: "3×3 ম্যাট্রিক্সের নির্ণায়ক নির্ণয়ে কোন পদ্ধতি ব্যবহৃত হয়?", options: ["ক্র্যামারের সূত্র", "সরাসরি গুণফল", "সারুসের নিয়ম / কো-ফ্যাক্টর", "গাউসের সূত্র"], correctOption: 2, marks: 1 },
    ]
  },
  {
    title: "উচ্চতর গণিত ১ম পত্র — অধ্যায় ২: ভেক্টর MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "দুটি ভেক্টর পরস্পর লম্ব হলে তাদের ডট গুণফল কত?", options: ["|A||B|", "1", "0", "-|A||B|"], correctOption: 2, marks: 1 },
      { questionText: "A⃗ = 3î + 4ĵ হলে |A| = ?", options: ["7", "√7", "5", "25"], correctOption: 2, marks: 1 },
      { questionText: "A⃗ × A⃗ = ?", options: ["|A|²", "A²", "শূন্য ভেক্টর", "1"], correctOption: 2, marks: 1 },
      { questionText: "একক ভেক্টরের মান কত?", options: ["0", "1", "অসীম", "ভেক্টরের উপর নির্ভর করে"], correctOption: 1, marks: 1 },
      { questionText: "ক্রস গুণফলের ফলাফল কী ধরনের রাশি?", options: ["স্কেলার", "ভেক্টর", "মাত্রাহীন", "জটিল সংখ্যা"], correctOption: 1, marks: 1 },
      { questionText: "দুটি সমান্তরাল ভেক্টরের ক্রস গুণফল কত?", options: ["|A||B|", "0", "সর্বোচ্চ মান", "|A||B|sin90°"], correctOption: 1, marks: 1 },
      { questionText: "A⃗ · B⃗ = |A||B|cosθ হলে θ = 0° হলে A⃗ · B⃗ = ?", options: ["0", "|A||B|", "-|A||B|", "1"], correctOption: 1, marks: 1 },
      { questionText: "î · ĵ = ?", options: ["1", "0", "î", "ĵ"], correctOption: 1, marks: 1 },
      { questionText: "î × ĵ = ?", options: ["1", "0", "k̂", "-k̂"], correctOption: 2, marks: 1 },
      { questionText: "অবস্থান ভেক্টর 2î + 3ĵ এবং 5î + 7ĵ হলে মধ্যবিন্দুর অবস্থান ভেক্টর কত?", options: ["3.5î + 5ĵ", "7î + 10ĵ", "3î + 4ĵ", "1.5î + 2ĵ"], correctOption: 0, marks: 1 },
    ]
  },
  {
    title: "উচ্চতর গণিত ১ম পত্র — অধ্যায় ৩: সরলরেখা MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "দুটি বিন্দু (x₁,y₁) ও (x₂,y₂) এর মধ্যবর্তী দূরত্ব = ?", options: ["√[(x₂-x₁)² + (y₂-y₁)²]", "(x₂-x₁) + (y₂-y₁)", "√[(x₂+x₁)² + (y₂+y₁)²]", "(x₂-x₁)² + (y₂-y₁)²"], correctOption: 0, marks: 1 },
      { questionText: "y = mx + c সমীকরণে m কী নির্দেশ করে?", options: ["y-অন্তঃখণ্ড", "ঢাল", "x-অন্তঃখণ্ড", "দূরত্ব"], correctOption: 1, marks: 1 },
      { questionText: "দুটি সমান্তরাল রেখার ঢাল পরস্পর —", options: ["বিপরীত", "সমান", "ঋণাত্মক গুণিতক", "লম্ব"], correctOption: 1, marks: 1 },
      { questionText: "দুটি লম্ব রেখার ঢাল m₁ ও m₂ হলে m₁ × m₂ = ?", options: ["0", "1", "-1", "∞"], correctOption: 2, marks: 1 },
      { questionText: "ax + by + c = 0 রেখা থেকে (x₁,y₁) বিন্দুর দূরত্ব = ?", options: ["|ax₁+by₁+c|/√(a²+b²)", "ax₁+by₁+c", "(ax₁+by₁)/(a+b)", "|ax₁+by₁|/c"], correctOption: 0, marks: 1 },
      { questionText: "মূলবিন্দুগামী রেখার সমীকরণ কোনটি?", options: ["y = mx + c", "y = mx", "x = a", "y = c"], correctOption: 1, marks: 1 },
      { questionText: "x-অক্ষের সমীকরণ কোনটি?", options: ["x = 0", "y = 0", "x = y", "x + y = 0"], correctOption: 1, marks: 1 },
      { questionText: "দুটি রেখার ছেদবিন্দু নির্ণয়ে কোন পদ্ধতি ব্যবহৃত হয়?", options: ["অন্তরীকরণ", "যোগজীকরণ", "যুগপৎ সমীকরণ সমাধান", "ম্যাট্রিক্স গুণন"], correctOption: 2, marks: 1 },
      { questionText: "x/a + y/b = 1 সমীকরণে রেখাটি x-অক্ষকে কোথায় ছেদ করে?", options: ["(0, b)", "(a, 0)", "(0, a)", "(b, 0)"], correctOption: 1, marks: 1 },
      { questionText: "তিনটি বিন্দু সমরেখ হলে তাদের দ্বারা গঠিত ত্রিভুজের ক্ষেত্রফল কত?", options: ["1", "∞", "0", "নির্ণেয়"], correctOption: 2, marks: 1 },
    ]
  },
  {
    title: "উচ্চতর গণিত ১ম পত্র — অধ্যায় ৪: বৃত্ত MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "কেন্দ্র (h,k) এবং ব্যাসার্ধ r এর বৃত্তের সমীকরণ কোনটি?", options: ["(x-h)²+(y-k)²=r", "(x+h)²+(y+k)²=r²", "(x-h)²+(y-k)²=r²", "x²+y²=r"], correctOption: 2, marks: 1 },
      { questionText: "x²+y²+2gx+2fy+c=0 বৃত্তের কেন্দ্র কোথায়?", options: ["(g, f)", "(-g, -f)", "(2g, 2f)", "(-2g, -2f)"], correctOption: 1, marks: 1 },
      { questionText: "x²+y²=25 বৃত্তের ব্যাসার্ধ কত?", options: ["25", "√25", "5", "12.5"], correctOption: 2, marks: 1 },
      { questionText: "বৃত্তের স্পর্শকের সাথে ব্যাসার্ধ কত ডিগ্রি কোণ করে?", options: ["0°", "45°", "60°", "90°"], correctOption: 3, marks: 1 },
      { questionText: "মূলবিন্দু কেন্দ্রবিশিষ্ট বৃত্তের সমীকরণ কোনটি?", options: ["x²+y²=r²", "(x-a)²+(y-b)²=r²", "x²+y²+2gx+2fy=0", "x²-y²=r²"], correctOption: 0, marks: 1 },
      { questionText: "বৃত্তের ব্যাসার্ধ = √(g²+f²-c) সূত্রে c > g²+f² হলে কী ঘটে?", options: ["বৃত্ত বিদ্যমান", "বৃত্ত অসম্ভব", "বিন্দু বৃত্ত", "ব্যাসার্ধ = 0"], correctOption: 1, marks: 1 },
      { questionText: "দুটি বৃত্তের সাধারণ জ্যা-এর সমীকরণ পাওয়া যায় —", options: ["যোগ করে", "বিয়োগ করে", "গুণ করে", "ভাগ করে"], correctOption: 1, marks: 1 },
      { questionText: "y = mx + c সরলরেখা x²+y²=a² বৃত্তকে স্পর্শ করলে c² = ?", options: ["a²(1+m)", "a²(1+m²)", "a²m²", "a²/m²"], correctOption: 1, marks: 1 },
      { questionText: "x²+y²=r² বৃত্তের উপর (x₁,y₁) বিন্দুতে স্পর্শকের সমীকরণ কোনটি?", options: ["xx₁+yy₁=r²", "xx₁-yy₁=r²", "x/x₁+y/y₁=r²", "xx₁+yy₁=r"], correctOption: 0, marks: 1 },
      { questionText: "বৃত্তের কেন্দ্র x-অক্ষের উপর থাকলে সমীকরণে কোনটি শূন্য?", options: ["g", "f", "c", "r"], correctOption: 1, marks: 1 },
    ]
  },
  {
    title: "উচ্চতর গণিত ১ম পত্র — অধ্যায় ৫: বিন্যাস ও সমাবেশ MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "n! = ?", options: ["n(n+1)(n+2)...1", "n(n-1)(n-2)...1", "1×2×3...n", "উভয় (b) ও (c)"], correctOption: 3, marks: 1 },
      { questionText: "0! = ?", options: ["0", "1", "অসংজ্ঞায়িত", "∞"], correctOption: 1, marks: 1 },
      { questionText: "nPr = ?", options: ["n!/(n-r)!", "n!/r!", "n!/(n-r)!r!", "n!/r!(n+r)!"], correctOption: 0, marks: 1 },
      { questionText: "nCr = ?", options: ["n!/(n-r)!", "n!/r!", "n!/(n-r)!r!", "nPr × r!"], correctOption: 2, marks: 1 },
      { questionText: "nC0 = ?", options: ["0", "1", "n", "n!"], correctOption: 1, marks: 1 },
      { questionText: "nCr = nC(n-r) — এই ধর্ম কখন প্রযোজ্য?", options: ["শুধু r=0 হলে", "সর্বদা", "শুধু n>r হলে", "শুধু n=r হলে"], correctOption: 1, marks: 1 },
      { questionText: "5P3 = ?", options: ["60", "10", "120", "20"], correctOption: 0, marks: 1 },
      { questionText: "5C2 = ?", options: ["20", "10", "60", "5"], correctOption: 1, marks: 1 },
      { questionText: "MISSISSIPPI শব্দটির অক্ষরগুলো কত ভাবে সাজানো যায়?", options: ["11!", "11!/(4!4!2!)", "11!/4!", "11!/(4!2!)"], correctOption: 1, marks: 1 },
      { questionText: "দ্বিপদী সূত্রে (a+b)ⁿ এর সম্প্রসারণে পদ সংখ্যা কত?", options: ["n", "n+1", "n-1", "2n"], correctOption: 1, marks: 1 },
    ]
  },
  {
    title: "উচ্চতর গণিত ১ম পত্র — অধ্যায় ৬: ত্রিকোণমিতিক অনুপাত MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "180° = কত রেডিয়ান?", options: ["π/2", "π", "2π", "π/4"], correctOption: 1, marks: 1 },
      { questionText: "sin²θ + cos²θ = ?", options: ["0", "1", "2", "sinθ cosθ"], correctOption: 1, marks: 1 },
      { questionText: "1 রেডিয়ান = কত ডিগ্রি (প্রায়)?", options: ["45°", "57.3°", "90°", "60°"], correctOption: 1, marks: 1 },
      { questionText: "tanθ = ?", options: ["cosθ/sinθ", "sinθ/cosθ", "1/sinθ", "1/cosθ"], correctOption: 1, marks: 1 },
      { questionText: "sec²θ - tan²θ = ?", options: ["0", "1", "2", "-1"], correctOption: 1, marks: 1 },
      { questionText: "বৃত্তকলার দৈর্ঘ্য s = ?", options: ["rθ (θ রেডিয়ানে)", "πr²θ", "2πrθ", "r/θ"], correctOption: 0, marks: 1 },
      { questionText: "sin30° = ?", options: ["1", "√3/2", "1/2", "1/√2"], correctOption: 2, marks: 1 },
      { questionText: "cos60° = ?", options: ["1", "√3/2", "1/2", "0"], correctOption: 2, marks: 1 },
      { questionText: "tan45° = ?", options: ["0", "1", "√3", "1/√3"], correctOption: 1, marks: 1 },
      { questionText: "cosec²θ - cot²θ = ?", options: ["-1", "0", "1", "2"], correctOption: 2, marks: 1 },
    ]
  },
  {
    title: "উচ্চতর গণিত ১ম পত্র — অধ্যায় ৭: সংযুক্ত কোণের ত্রিকোণমিতিক অনুপাত MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "sin(90°-θ) = ?", options: ["sinθ", "cosθ", "-sinθ", "-cosθ"], correctOption: 1, marks: 1 },
      { questionText: "cos(A+B) = ?", options: ["cosAcosB + sinAsinB", "cosAcosB - sinAsinB", "sinAcosB + cosAsinB", "sinAcosB - cosAsinB"], correctOption: 1, marks: 1 },
      { questionText: "sin2A = ?", options: ["2sinA", "2sinAcosA", "sin²A + cos²A", "2cos²A - 1"], correctOption: 1, marks: 1 },
      { questionText: "cos2A = ?", options: ["2cosA", "cos²A - sin²A", "2sinAcosA", "sin²A + cos²A"], correctOption: 1, marks: 1 },
      { questionText: "tan(A+B) = ?", options: ["tanA+tanB", "(tanA+tanB)/(1-tanAtanB)", "(tanA-tanB)/(1+tanAtanB)", "tanAtanB"], correctOption: 1, marks: 1 },
      { questionText: "sin(180°-θ) = ?", options: ["-sinθ", "sinθ", "cosθ", "-cosθ"], correctOption: 1, marks: 1 },
      { questionText: "cos(180°+θ) = ?", options: ["cosθ", "-cosθ", "sinθ", "-sinθ"], correctOption: 1, marks: 1 },
      { questionText: "2sinAcosB = ?", options: ["sin(A+B)+sin(A-B)", "sin(A+B)-sin(A-B)", "cos(A-B)-cos(A+B)", "cos(A+B)+cos(A-B)"], correctOption: 0, marks: 1 },
      { questionText: "sin18° = ?", options: ["(√5-1)/4", "(√5+1)/4", "(√3-1)/4", "1/4"], correctOption: 0, marks: 1 },
      { questionText: "ত্রিভুজ ABC-তে A+B+C = ?", options: ["90°", "180°", "270°", "360°"], correctOption: 1, marks: 1 },
    ]
  },
  {
    title: "উচ্চতর গণিত ১ম পত্র — অধ্যায় ৮: ফাংশন ও লেখচিত্র MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "f(x) = x² এর ডোমেইন কোনটি?", options: ["x > 0", "x ≥ 0", "সকল বাস্তব সংখ্যা", "x ≠ 0"], correctOption: 2, marks: 1 },
      { questionText: "f(x) = 1/x এর ডোমেইন কোনটি?", options: ["সকল বাস্তব সংখ্যা", "x ≠ 0", "x > 0", "x ≥ 0"], correctOption: 1, marks: 1 },
      { questionText: "একটি ফাংশন এক-এক (one-one) হলে —", options: ["একাধিক x একই y দেয়", "প্রতিটি x ভিন্ন y দেয়", "ডোমেইন = রেঞ্জ", "ফাংশন ধ্রুবক"], correctOption: 1, marks: 1 },
      { questionText: "f(x) = sinx এর পর্যায়কাল কত?", options: ["π", "2π", "π/2", "4π"], correctOption: 1, marks: 1 },
      { questionText: "f(x) = |x| এর লেখচিত্র কেমন?", options: ["সরলরেখা", "V-আকৃতি", "পরাবৃত্ত", "বৃত্ত"], correctOption: 1, marks: 1 },
      { questionText: "f(x) = eˣ এর বিপরীত ফাংশন কোনটি?", options: ["1/eˣ", "ln(x)", "e⁻ˣ", "x²"], correctOption: 1, marks: 1 },
      { questionText: "f(g(x)) কে কী বলা হয়?", options: ["যোগ ফাংশন", "যৌগিক ফাংশন", "বিপরীত ফাংশন", "ধ্রুবক ফাংশন"], correctOption: 1, marks: 1 },
      { questionText: "f(x) = √x এর রেঞ্জ কোনটি?", options: ["সকল বাস্তব সংখ্যা", "x ≥ 0", "y ≥ 0", "y > 0"], correctOption: 2, marks: 1 },
      { questionText: "জোড় ফাংশনের ক্ষেত্রে f(-x) = ?", options: ["-f(x)", "f(x)", "0", "1/f(x)"], correctOption: 1, marks: 1 },
      { questionText: "f(x) = tanx এর পর্যায়কাল কত?", options: ["2π", "π", "π/2", "4π"], correctOption: 1, marks: 1 },
    ]
  },
  {
    title: "উচ্চতর গণিত ১ম পত্র — অধ্যায় ৯: অন্তরীকরণ MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "d/dx (xⁿ) = ?", options: ["xⁿ⁻¹", "nxⁿ", "nxⁿ⁻¹", "(n-1)xⁿ"], correctOption: 2, marks: 1 },
      { questionText: "d/dx (sinx) = ?", options: ["-sinx", "cosx", "-cosx", "tanx"], correctOption: 1, marks: 1 },
      { questionText: "d/dx (eˣ) = ?", options: ["xeˣ⁻¹", "eˣ", "eˣ/x", "xeˣ"], correctOption: 1, marks: 1 },
      { questionText: "d/dx (ln x) = ?", options: ["ln x", "1/x", "x", "eˣ"], correctOption: 1, marks: 1 },
      { questionText: "d/dx (k) = ? (k ধ্রুবক)", options: ["k", "1", "0", "kx"], correctOption: 2, marks: 1 },
      { questionText: "চেইন রুল: d/dx [f(g(x))] = ?", options: ["f'(x)g'(x)", "f'(g(x))·g'(x)", "f(g'(x))", "f'(g(x))"], correctOption: 1, marks: 1 },
      { questionText: "d/dx (tanx) = ?", options: ["sec²x", "cosec²x", "-sec²x", "secx tanx"], correctOption: 0, marks: 1 },
      { questionText: "lim(x→0) sinx/x = ?", options: ["0", "∞", "1", "sinx"], correctOption: 2, marks: 1 },
      { questionText: "f(x) = x³ এর x = 2 বিন্দুতে অন্তরজ কত?", options: ["6", "8", "12", "4"], correctOption: 2, marks: 1 },
      { questionText: "d/dx (uv) = ? (গুণনের সূত্র)", options: ["u'v'", "uv' + u'v", "uv' - u'v", "(u'v - uv')/v²"], correctOption: 1, marks: 1 },
    ]
  },
  {
    title: "উচ্চতর গণিত ১ম পত্র — অধ্যায় ১০: যোগজীকরণ MCQ",
    duration: 12, totalMarks: 10, passMarks: 6,
    questions: [
      { questionText: "∫xⁿ dx = ? (n ≠ -1)", options: ["xⁿ⁺¹/(n+1) + C", "nxⁿ⁻¹ + C", "xⁿ/n + C", "xⁿ⁺¹ + C"], correctOption: 0, marks: 1 },
      { questionText: "∫sinx dx = ?", options: ["sinx + C", "cosx + C", "-cosx + C", "-sinx + C"], correctOption: 2, marks: 1 },
      { questionText: "∫eˣ dx = ?", options: ["xeˣ + C", "eˣ + C", "eˣ/x + C", "eˣ⁺¹ + C"], correctOption: 1, marks: 1 },
      { questionText: "∫(1/x) dx = ?", options: ["x² + C", "ln|x| + C", "-1/x² + C", "eˣ + C"], correctOption: 1, marks: 1 },
      { questionText: "∫cosx dx = ?", options: ["-sinx + C", "sinx + C", "cosx + C", "-cosx + C"], correctOption: 1, marks: 1 },
      { questionText: "নির্দিষ্ট যোগজ ∫ₐᵇ f(x)dx কী নির্দেশ করে?", options: ["ফাংশনের সর্বোচ্চ মান", "ফাংশনের ন্যূনতম মান", "বক্ররেখার নিচের ক্ষেত্রফল", "ফাংশনের ঢাল"], correctOption: 2, marks: 1 },
      { questionText: "∫sec²x dx = ?", options: ["secx + C", "tanx + C", "-tanx + C", "sec²x + C"], correctOption: 1, marks: 1 },
      { questionText: "প্রতিস্থাপন পদ্ধতিতে ∫f(g(x))g'(x)dx = ?", options: ["F(g(x)) + C", "f(x)g(x) + C", "F(x) + C", "f'(g(x)) + C"], correctOption: 0, marks: 1 },
      { questionText: "∫₀^π sinx dx = ?", options: ["0", "1", "2", "-2"], correctOption: 2, marks: 1 },
      { questionText: "∫k dx = ? (k ধ্রুবক)", options: ["k", "kx + C", "k² + C", "0"], correctOption: 1, marks: 1 },
    ]
  },
];

async function seedHigherMathExams() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅ Connected to MongoDB");

    const course = await Course.findOne({ title: "Higher Math - 1st Paper (HSC)" });
    if (!course) { console.log("❌ Higher Math course not found! Run seedHigherMath.js first."); process.exit(1); }

    let created = 0, skipped = 0;
    for (const examData of mathExams) {
      const exists = await Exam.findOne({ title: examData.title });
      if (exists) { skipped++; continue; }
      const exam = new Exam({ ...examData, courseId: course._id, isActive: true });
      await exam.save();
      created++;
      console.log(`  ✅ ${examData.title}`);
    }

    console.log(`\n📝 Higher Math Exams: ${created} created, ${skipped} already existed`);
    console.log("   10 chapter-wise MCQ exams (10 questions each)");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

seedHigherMathExams();
