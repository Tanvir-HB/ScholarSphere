require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Course = require("./models/Course");
const Note = require("./models/Notes");

const GLOBAL_NOTE_URL = "https://drive.google.com/file/d/1K-bE0rNvV4AB2Ew51jemQHCTjEHOQ7jf/view?usp=sharing";
const COURSE_NOTE_URL = "https://drive.google.com/file/d/1K3agIpcZc8XL31wYVNPeV03EYRWUT_9E/view?usp=sharing";

async function seedNotes() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("✅ Connected to MongoDB for seeding notes");

        // Find an admin or teacher to be the creator
        let creator = await User.findOne({ role: "admin" });
        if (!creator) creator = await User.findOne({ role: "teacher" });
        if (!creator) creator = await User.findOne({});

        if (!creator) {
            console.error("❌ No users found in database. Please run seedData.js first.");
            process.exit(1);
        }

        console.log(`👨‍🏫 Using creator: ${creator.name} (${creator.email})`);

        // 1. Create or Update Global Note
        let globalNote = await Note.findOne({ isGlobal: true });
        if (!globalNote) {
            // Check if there's a note with global title
            globalNote = await Note.findOne({ title: /Global Study Guide/i });
        }

        if (!globalNote) {
            globalNote = new Note({
                title: "ScholarSphere — Global Study Guide & Exam Instructions",
                content: "Comprehensive study guide, exam rules, and general instructions applicable for all ScholarSphere students across all enrolled courses.",
                fileUrl: GLOBAL_NOTE_URL,
                isGlobal: true,
                courseId: null,
                createdBy: creator._id
            });
            await globalNote.save();
            console.log("🌐 Created Global Note successfully");
        } else {
            globalNote.title = "ScholarSphere — Global Study Guide & Exam Instructions";
            globalNote.content = "Comprehensive study guide, exam rules, and general instructions applicable for all ScholarSphere students across all enrolled courses.";
            globalNote.fileUrl = GLOBAL_NOTE_URL;
            globalNote.isGlobal = true;
            globalNote.courseId = null;
            await globalNote.save();
            console.log("🌐 Updated Global Note successfully");
        }

        // 2. Fix any orphaned notes (where courseId is null and isGlobal is false)
        const orphanedNotes = await Note.find({ courseId: null, isGlobal: false });
        console.log(`🔍 Found ${orphanedNotes.length} orphaned note(s) to check...`);

        for (const note of orphanedNotes) {
            let targetCourse = null;
            if (/পদার্থ|Physics/i.test(note.title)) {
                targetCourse = await Course.findOne({ title: /Physics/i });
            } else if (/গণিত|Math/i.test(note.title)) {
                targetCourse = await Course.findOne({ title: /Math/i });
            } else if (/Circuit/i.test(note.title)) {
                targetCourse = await Course.findOne({ title: /Circuit/i });
            } else if (/রসায়ন|Chemistry/i.test(note.title)) {
                targetCourse = await Course.findOne({ title: /Chemistry/i });
            }

            if (targetCourse) {
                note.courseId = targetCourse._id;
                note.fileUrl = COURSE_NOTE_URL;
                await note.save();
                console.log(`🔗 Linked orphaned note "${note.title}" to course: ${targetCourse.title}`);
            }
        }

        // 3. Ensure EVERY course has the course exclusive note for demonstration
        const allCourses = await Course.find({});
        console.log(`📚 Checking ${allCourses.length} course(s) in database...`);

        for (const course of allCourses) {
            let courseNotes = await Note.find({ courseId: course._id });
            
            if (courseNotes.length > 0) {
                // Update all existing notes for this course to use the demonstration course note URL
                for (const note of courseNotes) {
                    note.fileUrl = COURSE_NOTE_URL;
                    await note.save();
                    console.log(`📄 Updated existing note "${note.title}" for course: ${course.title}`);
                }
            } else {
                // Create a course exclusive note for this course
                const newNote = new Note({
                    title: `${course.title} — Course Exclusive Note & Study Material`,
                    content: `Complete chapter-wise lecture notes, formula cheat sheet, and practice question bank for ${course.title}.`,
                    fileUrl: COURSE_NOTE_URL,
                    courseId: course._id,
                    isGlobal: false,
                    createdBy: creator._id
                });
                await newNote.save();
                console.log(`✨ Created course exclusive note for course: ${course.title}`);
            }
        }

        console.log("\n✅ All notes seeded and linked successfully!");
        process.exit(0);
    } catch (error) {
        console.error("❌ Seeding error:", error);
        process.exit(1);
    }
}

seedNotes();
