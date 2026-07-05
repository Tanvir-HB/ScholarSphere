const mongoose = require('mongoose');
const User = require('../models/User');
const ResponseHandler = require('../utils/responseHandler');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const admin = require('../config/firebase');

class UserController {
    // 1. Register User
    static async register(req, res, next) {
        try {
            const { email, password, name } = req.body;
            if (!email || !password || !name) {
                return ResponseHandler.error(res, 'Name, email, and password are required', 400);
            }

            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return ResponseHandler.error(res, 'User already exists', 400);
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const userId = uuidv4();

            const newUser = new User({
                email,
                name,
                password: hashedPassword,
                userId,
                role: 'student'
            });

            await newUser.save();

            const token = jwt.sign({ uid: userId }, process.env.JWT_SECRET || 'scholarsphere_secret_fallback_key', { expiresIn: '7d' });

            const isProduction = process.env.NODE_ENV === 'production';
            res.cookie('token', token, {
                httpOnly: true,
                secure: isProduction,
                sameSite: isProduction ? 'none' : 'lax',
                maxAge: 7 * 24 * 60 * 60 * 1000,
                path: '/',
            });

            const safeUser = { ...newUser.toObject() };
            delete safeUser.password;

            ResponseHandler.created(res, { user: safeUser, token }, 'User registered successfully');
        } catch (error) {
            next(error);
        }
    }

    // 1.5 Login User
    static async login(req, res, next) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return ResponseHandler.error(res, 'Email and password are required', 400);
            }

            const user = await User.findOne({ email });
            if (!user) {
                return ResponseHandler.error(res, 'Invalid credentials', 401);
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return ResponseHandler.error(res, 'Invalid credentials', 401);
            }

            const token = jwt.sign({ uid: user.userId }, process.env.JWT_SECRET || 'scholarsphere_secret_fallback_key', { expiresIn: '7d' });

            const isProduction = process.env.NODE_ENV === 'production';
            res.cookie('token', token, {
                httpOnly: true,
                secure: isProduction,
                sameSite: isProduction ? 'none' : 'lax',
                maxAge: 7 * 24 * 60 * 60 * 1000,
                path: '/',
            });

            const safeUser = { ...user.toObject() };
            delete safeUser.password;

            ResponseHandler.success(res, { user: safeUser, token }, 'User logged in successfully');
        } catch (error) {
            next(error);
        }
    }

    // 1.8 Google Login
    static async googleLogin(req, res, next) {
        try {
            const { idToken } = req.body;
            if (!idToken) {
                return ResponseHandler.error(res, 'Firebase ID token is required', 400);
            }

            // Verify the Firebase token using Admin SDK
            const decodedToken = await admin.auth().verifyIdToken(idToken);
            const { email, name, uid } = decodedToken;

            // Check if user exists in MongoDB via email OR firebase UID
            let user = await User.findOne({ 
                $or: [{ email: email }, { firebaseUid: uid }] 
            });

            if (!user) {
                // Register a new user automatically via Google
                const userId = uuidv4();
                user = new User({
                    email,
                    name: name || 'Google User',
                    userId,
                    firebaseUid: uid,
                    role: 'student',
                    // Auto-generated password since it's required by schema but never used for login
                    password: await bcrypt.hash(uuidv4(), 10) 
                });
                await user.save();
            } else if (!user.firebaseUid) {
                // Link Google account if user already existed
                user.firebaseUid = uid;
                await user.save();
            }

            // Create our own JWT (keeps your existing auth flow working)
            const token = jwt.sign({ uid: user.userId }, process.env.JWT_SECRET || 'scholarsphere_secret_fallback_key', { expiresIn: '7d' });

            const isProduction = process.env.NODE_ENV === 'production';
            res.cookie('token', token, {
                httpOnly: true,
                secure: isProduction,
                sameSite: isProduction ? 'none' : 'lax',
                maxAge: 7 * 24 * 60 * 60 * 1000,
                path: '/',
            });

            const safeUser = { ...user.toObject() };
            delete safeUser.password;

            ResponseHandler.success(res, { user: safeUser, token }, 'Google login successful');
        } catch (error) {
            console.error('Google Auth Error:', error);
            return ResponseHandler.error(res, 'Invalid or expired Google token', 401);
        }
    }

    // 2. Logout
    static async logout(req, res, next) {
        try {
            const isProduction = process.env.NODE_ENV === 'production';

            res.clearCookie("token", {
                httpOnly: true,
                secure: isProduction,
                sameSite: isProduction ? 'none' : 'lax',
                path: '/',
            });
            ResponseHandler.success(res, {}, 'Logout successful');
        } catch (error) {
            next(error);
        }
    }

    // 3. Get Profile (Detailed)
    // controllers/userController.js (Revised)

    static async getProfile(req, res, next) {
        try {
            const userId = req.user.userId;
            const user = await User.findOne({ userId })
                // 💡 FIX: Select all fields needed by CourseCard (thumbnail, price, etc.)
                .populate('purchasedCourses', 'title classType thumbnail price discountedPrice studentsEnrolled examsNumber')
                .select('-__v');

            if (!user) {
                return ResponseHandler.error(res, 'User not found', 404);
            }
            ResponseHandler.success(res, { user }, 'Profile retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    // 4. Get Teachers List (teachers + admins can be instructors)
    static async getTeachers(req, res, next) {
        try {
            const teachers = await User.find({ role: { $in: ['teacher', 'admin'] } })
                .select('name email profileImage school college session role')
                .lean();
            ResponseHandler.success(res, { teachers }, 'Teachers retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    // 5. Update Profile (Optimized with findOneAndUpdate)
    static async updateProfile(req, res, next) {
        try {
            const userId = req.user.userId;

            // Only allow explicitly defined fields to be updated
            const {
                name,
                phone,
                guardianPhone,
                guardianEmail,
                school,
                college,
                session,
                facebookId,
                profileImage
            } = req.body;

            // Construct update object only with provided and non-empty values
            const updates = {
                ...(name && { name }),
                ...(phone && { phone }),
                ...(guardianPhone && { guardianPhone }),
                ...(guardianEmail && { guardianEmail }),
                ...(school && { school }),
                ...(college && { college }),
                ...(session && { session }),
                ...(facebookId && { facebookId }),
                ...(profileImage && { profileImage }),
            };

            if (Object.keys(updates).length === 0) {
                return ResponseHandler.error(res, 'No valid fields provided for update', 400);
            }

            const user = await User.findOneAndUpdate(
                { userId },
                { $set: updates },
                { new: true, runValidators: true }
            ).select('-__v');

            if (!user) {
                return ResponseHandler.error(res, 'User not found', 404);
            }

            ResponseHandler.success(res, { user }, 'Profile updated successfully');
        } catch (error) {
            next(error);
        }
    }

    // 6. Update User Role
    static async updateRole(req, res, next) {
        try {
            const { userId, role } = req.body;
            if (!['student', 'teacher', 'moderator', 'admin'].includes(role)) {
                return ResponseHandler.error(res, 'Invalid role', 400);
            }

            // Prevent creating new admins via API
            if (role === 'admin') {
                return ResponseHandler.error(res, 'Admins cannot create other admins', 403);
            }

            const user = await User.findOne({ userId });
            if (!user) {
                return ResponseHandler.error(res, 'User not found', 404);
            }

            // Prevent admin from demoting themselves
            if (user.userId === req.user.userId && role !== 'admin') {
                return ResponseHandler.error(res, 'Admins cannot demote themselves', 403);
            }

            user.role = role;
            await user.save();
            ResponseHandler.success(res, { user }, `User role updated to ${role}`);
        } catch (error) {
            next(error);
        }
    }

    // 7. Filter Users
    static async filterUsers(req, res, next) {
        try {
            const { role, school, college, session } = req.query;
            const query = {};
            if (role) query.role = role;
            // Use regex for partial, case-insensitive matches on school/college
            if (school) query.school = new RegExp(school, 'i');
            if (college) query.college = new RegExp(college, 'i');
            if (session) query.session = session;
            const users = await User.find(query)
                .select('name email role school college session')
                .lean();
            ResponseHandler.success(res, { users }, 'Users filtered successfully');
        } catch (error) {
            next(error);
        }
    }

    // 8. List All Users
    static async listUsers(req, res, next) {
        try {
            // Ensure sensitive fields are excluded (like the version key, and any password field)
            const users = await User.find().select("-password -__v").lean();
            ResponseHandler.success(res, { users }, 'Users retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    // 9. Delete User
    static async deleteUser(req, res, next) {
        try {
            const { userId } = req.params;
            if (userId === req.user.userId) {
                return ResponseHandler.error(res, 'Users cannot delete themselves', 403);
            }
            const user = await User.findOneAndDelete({ userId });
            if (!user) {
                return ResponseHandler.error(res, 'User not found', 404);
            }
            ResponseHandler.success(res, {}, 'User deleted successfully');
        } catch (error) {
            next(error);
        }
    }

    // 10. Get User by ID (Mongoose ID)
    static async getUserById(req, res, next) {
        try {
            // Note: This endpoint uses the Mongoose ObjectId, not the Firebase UID
            const { userId } = req.params;
            const user = await User.findById(userId)
                .populate('purchasedCourses', 'title classType thumbnail price discountedPrice studentsEnrolled examsNumber')
                .select('-password -__v');
            if (!user) {
                return ResponseHandler.error(res, 'User not found', 404);
            }
            ResponseHandler.success(res, { user }, 'User retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    // 11. Get Current User (from auth middleware)
    static async getMe(req, res, next) {
        try {
            // The req.user object is populated by your authentication middleware
            // Return only safe fields
            const safeUser = { ...req.user };
            delete safeUser.password;

            return ResponseHandler.success(res, { user: safeUser }, 'User profile retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    // 12. Upload Profile Image
    static async uploadProfileImage(req, res, next) {
        try {
            console.log("📸 UploadProfileImage Controller Hit");
            console.log("👤 User:", req.user?.userId, req.user?.name);
            console.log("📁 Req.file:", req.file);
            console.log("📋 Req.body:", req.body);

            if (!req.file) {
                console.error("❌ No file received in controller");
                return ResponseHandler.error(res, 'No image file provided', 400);
            }

            const userId = req.user.userId;
            const profileImage = req.file.path; // Cloudinary URL
            console.log(`✅ File uploaded to Cloudinary: ${profileImage}`);
            console.log(`🔄 Updating user ${userId} with new profile image...`);

            const user = await User.findOneAndUpdate(
                { userId },
                { $set: { profileImage } },
                { new: true }
            ).select('-password -__v');

            if (!user) {
                console.error(`❌ User not found for update: ${userId}`);
                return ResponseHandler.error(res, 'User not found', 404);
            }

            console.log(`🎉 User profile updated successfully. New Image: ${user.profileImage}`);
            ResponseHandler.success(res, { user, profileImage }, 'Profile image updated successfully');
        } catch (error) {
            console.error("❌ Error in uploadProfileImage:", error);
            console.error("Error stack:", error.stack);
            next(error);
        }
    }
}

module.exports = UserController;