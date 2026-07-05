require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Course = require("./models/Course");

async function seedData() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("Connected to MongoDB for seeding");
        
        const password = await bcrypt.hash("1234", 10);

        // All users to seed (upsert by userId)
        const allUsers = [
            { userId: "student_default", name: "Demo Student", email: "student@ss.com", role: "student", college: "N/A", schoolCollege: "N/A" },
            { userId: "teacher_default", name: "Demo Teacher", email: "teacher@ss.com", role: "admin", college: "N/A", schoolCollege: "N/A" },
            { userId: "teacher_001", name: "MD. Tanvir Hossain Bhuiyan", email: "tanvir@ss.com", role: "teacher", college: "Dept of ECE, RUET", schoolCollege: "Dept of ECE, RUET" },
            { userId: "teacher_002", name: "MD. Raouf Sazid", email: "raouf@ss.com", role: "teacher", college: "Dept of ECE, RUET", schoolCollege: "Dept of ECE, RUET" },
            { userId: "teacher_003", name: "Zaid Hossain", email: "zaid@ss.com", role: "teacher", college: "Dept of ECE, RUET", schoolCollege: "Dept of ECE, RUET" },
        ];

        const teacherIds = [];

        for (const u of allUsers) {
            const user = await User.findOneAndUpdate(
                { userId: u.userId },
                {
                    $set: {
                        name: u.name,
                        email: u.email,
                        password: password,
                        role: u.role,
                        college: u.college,
                        schoolCollege: u.schoolCollege
                    }
                },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
            console.log(`Upserted user: ${u.name} (${u.email})`);
            if (u.role === 'teacher') {
                teacherIds.push(user._id);
            }
        }

        const coursesData = [
            {
                title: "HSC Physics 2027: Basic To Advanced",
                classType: "HSC",
                price: 5000,
                discountedPrice: 3500,
                overview: "Complete syllabus coverage with animated visualizations.",
                instructors: teacherIds
            },
            {
                title: "SSC Crash Course",
                classType: "SSC",
                price: 3000,
                discountedPrice: 1500,
                overview: "Solve 500+ board questions in 3 months.",
                instructors: teacherIds
            }
        ];
        
        for (const c of coursesData) {
            let course = await Course.findOne({ title: c.title });
            if (!course) {
                course = new Course({
                    title: c.title,
                    classType: c.classType,
                    price: c.price,
                    discountedPrice: c.discountedPrice,
                    overview: c.overview,
                    instructors: c.instructors
                });
                await course.save();
                console.log(`Created course: ${c.title}`);
            } else {
                course.instructors = c.instructors;
                course.overview = c.overview;
                await course.save();
                console.log(`Updated course: ${c.title}`);
            }
        }
        
        console.log("\\nSeeding completed successfully!");
        console.log("\\nLogin credentials:");
        console.log("  Student:  student@ss.com / 1234");
        console.log("  Teacher:  teacher@ss.com / 1234");
        console.log("  Tanvir:   tanvir@ss.com / 1234");
        console.log("  Raouf:    raouf@ss.com / 1234");
        console.log("  Zaid:     zaid@ss.com / 1234");
        process.exit(0);
    } catch (err) {
        console.error("Seeding error:", err);
        process.exit(1);
    }
}

seedData();
