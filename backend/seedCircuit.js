require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Course = require("./models/Course");
const Exam = require("./models/Exam");
const Note = require("./models/Notes");

async function seedCircuitCourse() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("Connected to MongoDB");

        const password = await bcrypt.hash("1234", 10);

        // Ensure default teacher exists
        const teacher = await User.findOneAndUpdate(
            { userId: "teacher_default" },
            { $set: { name: "Demo Teacher", email: "teacher@ss.com", password, role: "admin" } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        console.log("Teacher ready:", teacher.email);

        // Create Course: Circuit & Systems-I
        let course = await Course.findOne({ title: "Circuit & Systems-I" });
        if (!course) {
            course = new Course({
                title: "Circuit & Systems-I",
                classType: "HSC",
                price: 4500,
                discountedPrice: 3200,
                overview: "Comprehensive course covering fundamental circuit theorems including KVL, KCL, Thevenin's, Norton's, Superposition, and Maximum Power Transfer Theorem. Essential for electrical engineering students.",
                instructors: [teacher._id]
            });
            await course.save();
            console.log("Created course: Circuit & Systems-I");
        } else {
            console.log("Course exists: Circuit & Systems-I");
        }

        // Create Note with Google Drive link (placeholder)
        let existingNote = await Note.findOne({ title: "Circuit & Systems-I: Fundamental Theorems" });
        if (!existingNote) {
            const note = new Note({
                title: "Circuit & Systems-I: Fundamental Theorems",
                content: "Complete PDF covering: Kirchhoff's Voltage Law (KVL), Kirchhoff's Current Law (KCL), Thevenin's Theorem, Norton's Theorem, Superposition Theorem, and Maximum Power Transfer Theorem with solved examples.",
                fileUrl: "https://drive.google.com/file/d/1K3agIpcZc8XL31wYVNPeV03EYRWUT_9E/view?usp=sharing",
                courseId: course._id,
                isGlobal: false,
                createdBy: teacher._id
            });
            await note.save();
            console.log("Created note: Circuit Theorems PDF");
        } else {
            existingNote.fileUrl = "https://drive.google.com/file/d/1K3agIpcZc8XL31wYVNPeV03EYRWUT_9E/view?usp=sharing";
            existingNote.courseId = course._id;
            existingNote.isGlobal = false;
            await existingNote.save();
            console.log("Updated note: Circuit Theorems PDF");
        }

        // Create Exam: Circuit Theorems Quiz (5 MCQ)
        const existingExam = await Exam.findOne({ title: "Circuit & Systems-I: Theorems Quiz" });
        if (!existingExam) {
            const exam = new Exam({
                title: "Circuit & Systems-I: Theorems Quiz",
                courseId: course._id,
                duration: 10, // 10 minutes
                totalMarks: 5,
                passMarks: 3,
                questions: [
                    {
                        questionText: "Kirchhoff's Voltage Law (KVL) states that the algebraic sum of all voltages around any closed loop in a circuit is equal to:",
                        options: ["The total current in the loop", "Zero", "The source voltage", "The resistance"],
                        correctOption: 1, // Zero
                        marks: 1
                    },
                    {
                        questionText: "According to Thevenin's Theorem, any linear bilateral network can be replaced by an equivalent circuit consisting of:",
                        options: [
                            "A current source in parallel with a resistance",
                            "A voltage source in series with a resistance",
                            "Two voltage sources in series",
                            "A resistance only"
                        ],
                        correctOption: 1, // Voltage source in series with resistance
                        marks: 1
                    },
                    {
                        questionText: "Norton's Theorem is the dual of which theorem?",
                        options: [
                            "Superposition Theorem",
                            "Maximum Power Transfer Theorem",
                            "Thevenin's Theorem",
                            "Kirchhoff's Current Law"
                        ],
                        correctOption: 2, // Thevenin's
                        marks: 1
                    },
                    {
                        questionText: "The Superposition Theorem is applicable only to circuits that are:",
                        options: [
                            "Non-linear",
                            "Linear and bilateral",
                            "Unilateral",
                            "Contains only DC sources"
                        ],
                        correctOption: 1, // Linear and bilateral
                        marks: 1
                    },
                    {
                        questionText: "Maximum power is transferred from source to load when the load resistance is:",
                        options: [
                            "Greater than the source resistance",
                            "Less than the source resistance",
                            "Equal to the source resistance",
                            "Equal to zero"
                        ],
                        correctOption: 2, // Equal to source resistance
                        marks: 1
                    }
                ],
                isActive: true
            });
            await exam.save();
            console.log("Created exam: Circuit Theorems Quiz (5 MCQ)");
        } else {
            console.log("Exam already exists");
        }

        console.log("\n✅ Circuit & Systems-I setup complete!");
        console.log("  Course: Circuit & Systems-I");
        console.log("  Note: Circuit Theorems PDF uploaded");
        console.log("  Exam: 5 MCQ Quiz ready for students");
        process.exit(0);
    } catch (err) {
        console.error("Seeding error:", err);
        process.exit(1);
    }
}

seedCircuitCourse();
