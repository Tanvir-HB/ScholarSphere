require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function seedTeacher() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        
        const email = "teacher@scholarsphere.com";
        const password = "password123";
        
        // Check if teacher exists
        let teacher = await User.findOne({ email });
        if (teacher) {
            console.log("Teacher account already exists!");
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        teacher = new User({
            userId: "teacher_admin_001",
            name: "Default Teacher",
            email: email,
            password: hashedPassword,
            role: "admin", // Let's give them admin so they have full access
        });

        await teacher.save();
        console.log(`Teacher seeded! Email: ${email} | Password: ${password}`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

seedTeacher();
