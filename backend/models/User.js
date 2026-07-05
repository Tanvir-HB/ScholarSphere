const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: [true, 'UID is required'],
        unique: true,
    },
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'Password is required']
    },
    phone: {
        type: String,
        trim: true,
        default: null
    },
    guardianPhone: {
        type: String,
        trim: true,
        default: null
    },
    guardianEmail: {
        type: String,
        trim: true,
        lowercase: true,
        default: null
    },
    schoolCollege: {
        type: String,
        trim: true,
        default: null
    },
    school: {
        type: String,
        trim: true,
        default: null
    },
    college: {
        type: String,
        trim: true,
        default: null
    },
    session: {
        type: String,
        trim: true,
        default: null
    },
    facebookId: {
        type: String,
        trim: true,
        default: null
    },
    role: {
        type: String,
        enum: ['student', 'teacher', 'moderator', 'admin'],
        default: 'student',
        required: true,
    },
    profileImage: {
        type: String,
    },
    purchasedCourses: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
    }],
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);