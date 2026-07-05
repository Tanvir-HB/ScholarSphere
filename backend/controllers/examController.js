const Exam = require('../models/Exam');
const Result = require('../models/Result');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const EmailService = require('../services/emailService');
const ResponseHandler = require('../utils/responseHandler');

class ExamController {
    // 1. Create Exam (Admin/Teacher)
    static async createExam(req, res, next) {
        try {
            const { title, courseId, duration, totalMarks, passMarks, questions } = req.body;

            const exam = await Exam.create({
                title,
                courseId,
                duration,
                totalMarks,
                passMarks,
                questions
            });

            ResponseHandler.created(res, { exam }, 'Exam created successfully');
        } catch (error) {
            next(error);
        }
    }

    // 1.5 Update Exam (Admin/Teacher)
    static async updateExam(req, res, next) {
        try {
            const { examId } = req.params;
            const { title, courseId, duration, totalMarks, passMarks, questions } = req.body;

            const exam = await Exam.findByIdAndUpdate(
                examId,
                { title, courseId, duration, totalMarks, passMarks, questions },
                { new: true, runValidators: true }
            );

            if (!exam) {
                return ResponseHandler.error(res, 'Exam not found', 404);
            }

            ResponseHandler.success(res, { exam }, 'Exam updated successfully');
        } catch (error) {
            next(error);
        }
    }

    // 1.6 Delete Exam (Admin/Teacher)
    static async deleteExam(req, res, next) {
        try {
            const { examId } = req.params;

            const exam = await Exam.findByIdAndDelete(examId);

            if (!exam) {
                return ResponseHandler.error(res, 'Exam not found', 404);
            }

            // Optionally delete associated results
            await Result.deleteMany({ examId });

            ResponseHandler.success(res, {}, 'Exam deleted successfully');
        } catch (error) {
            next(error);
        }
    }

    // 2. Get Exams by Course (enrolled students only)
    static async getExamsByCourse(req, res, next) {
        try {
            const { courseId } = req.params;
            const userId = req.user._id;
            const userRole = req.user.role;

            // Teachers/admins skip enrollment check
            if (!['admin', 'teacher', 'moderator'].includes(userRole)) {
                const enrollment = await Enrollment.findOne({ user: userId, course: courseId });
                if (!enrollment) {
                    return ResponseHandler.error(res, 'You must be enrolled in this course to view its exams', 403);
                }
            }

            const exams = await Exam.find({ courseId, isActive: true })
                .select('-questions')
                .lean();

            ResponseHandler.success(res, { exams }, 'Exams retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    // 2.5 Get All Exams — for admin/teacher dashboard; for students returns only enrolled-course exams
    static async getAllExams(req, res, next) {
        try {
            const userId = req.user._id;
            const userRole = req.user.role;

            if (['admin', 'teacher', 'moderator'].includes(userRole)) {
                // Return all exams with course info for admin/teacher
                const exams = await Exam.find({ isActive: true })
                    .select('-questions')
                    .populate('courseId', 'title classType')
                    .lean();
                return ResponseHandler.success(res, { exams }, 'All exams retrieved successfully');
            }

            // For students: only exams from enrolled courses
            const enrollments = await Enrollment.find({ user: userId }).select('course').lean();
            const enrolledCourseIds = enrollments.map(e => e.course);

            const exams = await Exam.find({ courseId: { $in: enrolledCourseIds }, isActive: true })
                .select('-questions')
                .populate('courseId', 'title classType')
                .lean();

            ResponseHandler.success(res, { exams }, 'Exams retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    // 3. Get Exam Details (Student - Taking Exam)
    static async getExamById(req, res, next) {
        try {
            const { examId } = req.params;
            const exam = await Exam.findById(examId).lean();

            if (!exam) {
                return ResponseHandler.error(res, 'Exam not found', 404);
            }

            // For students, we MUST hide the correctOption from the response
            // Authorization Check: Student must be enrolled
            if (req.user.role === 'student') {
                const userId = req.user._id;
                const enrollment = await Enrollment.findOne({ user: userId, course: exam.courseId });
                if (!enrollment) {
                    return ResponseHandler.error(res, 'You must be enrolled in this course to take this exam', 403);
                }

                exam.questions = exam.questions.map(q => {
                    const { correctOption, ...rest } = q;
                    return rest;
                });
            }

            ResponseHandler.success(res, { exam }, 'Exam retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    // 4. Submit Exam (Student)
    static async submitExam(req, res, next) {
        try {
            const { examId, answers } = req.body; // answers: [{ questionId, selectedOption }]
            const userId = req.user._id;
            let guardianEmailStatus = {
                status: 'skipped',
                message: 'Guardian email is not set for this student'
            };

            const exam = await Exam.findById(examId);
            if (!exam) {
                return ResponseHandler.error(res, 'Exam not found', 404);
            }

            // Enrollment check for submission
            if (req.user.role === 'student') {
                const enrollment = await Enrollment.findOne({ user: userId, course: exam.courseId });
                if (!enrollment) {
                    return ResponseHandler.error(res, 'Enrollment required to submit exam', 403);
                }
            }

            let score = 0;
            let correctAnswers = 0;
            let wrongAnswers = 0;
            const resultDetails = [];

            // Calculate Score
            exam.questions.forEach(question => {
                const studentAnswer = answers.find(a => a.questionId === question._id.toString());

                if (studentAnswer && studentAnswer.selectedOption === question.correctOption) {
                    score += question.marks;
                    correctAnswers++;
                    resultDetails.push({
                        questionId: question._id,
                        selectedOption: studentAnswer.selectedOption,
                        isCorrect: true
                    });
                } else {
                    wrongAnswers++;
                    resultDetails.push({
                        questionId: question._id,
                        selectedOption: studentAnswer ? studentAnswer.selectedOption : null,
                        isCorrect: false
                    });
                }
            });

            // Save Result
            const result = await Result.create({
                userId,
                examId,
                score,
                totalMarks: exam.totalMarks,
                correctAnswers,
                wrongAnswers,
                answers: resultDetails
            });

            // Send exam result email to guardian. The exam result remains saved even if SMTP fails.
            try {
                const student = await User.findById(userId).select('guardianEmail name userId').lean();
                console.log(`📧 Guardian email check: student=${student?.name}, guardianEmail=${student?.guardianEmail || 'NOT SET'}`);
                
                if (student?.guardianEmail) {
                    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
                    const profileLink = `${frontendUrl.replace(/\/$/, '')}/progress/${student._id}`;
                    const passed = score >= (exam.passMarks || 0);

                    console.log(`📧 Sending exam result email to ${student.guardianEmail} for student ${student.name}...`);

                    await EmailService.sendExamResultEmail({
                        guardianEmail: student.guardianEmail,
                        studentName: student.name,
                        examTitle: exam.title,
                        score,
                        totalMarks: exam.totalMarks,
                        correctAnswers,
                        wrongAnswers,
                        passed,
                        profileLink
                    });

                    guardianEmailStatus = {
                        status: 'sent',
                        to: student.guardianEmail,
                        message: 'Guardian exam result email sent'
                    };
                }
            } catch (emailLookupErr) {
                guardianEmailStatus = {
                    status: 'failed',
                    message: emailLookupErr.message
                };
                console.error('Guardian email failed:', emailLookupErr.message);
            }

            ResponseHandler.created(res, { result, guardianEmail: guardianEmailStatus }, 'Exam submitted successfully');
        } catch (error) {
            next(error);
        }
    }

    // 5. Get User Results (Student)
    static async getUserResults(req, res, next) {
        try {
            const userId = req.user._id;
            const results = await Result.find({ userId })
                .populate('examId', 'title')
                .sort({ createdAt: -1 })
                .lean();

            ResponseHandler.success(res, { results }, 'Results retrieved successfully');
        } catch (error) {
            next(error);
        }
    }
    // 6. Get Single Result with Full Details (Solution View)
    static async getResultById(req, res, next) {
        try {
            const { resultId } = req.params;
            const userId = req.user._id;

            const result = await Result.findById(resultId)
                .populate('examId') // Populate full exam details including questions
                .lean();

            if (!result) {
                return ResponseHandler.error(res, 'Result not found', 404);
            }

            // Authorization Check: User must own the result or be an admin/teacher
            if (result.userId.toString() !== userId.toString() && !['admin', 'teacher'].includes(req.user.role)) {
                return ResponseHandler.error(res, 'Unauthorized access to this result', 403);
            }

            ResponseHandler.success(res, { result }, 'Result details retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    // 7. Get Student Progress (Public - for guardian view)
    static async getStudentProgress(req, res, next) {
        try {
            const { userId } = req.params;

            // Get student basic info (safe fields only)
            const student = await User.findById(userId)
                .select('name email profileImage school college session createdAt')
                .lean();

            if (!student) {
                return ResponseHandler.error(res, 'Student not found', 404);
            }

            // Get all exam results for this student
            const results = await Result.find({ userId })
                .populate('examId', 'title courseId totalMarks passMarks')
                .sort({ createdAt: 1 }) // oldest first for chart chronology
                .lean();

            // Calculate aggregate stats
            const totalExams = results.length;
            const totalScore = results.reduce((sum, r) => sum + r.score, 0);
            const totalMaxScore = results.reduce((sum, r) => sum + r.totalMarks, 0);
            const averagePercentage = totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0;
            const passedExams = results.filter(r => {
                const passMarks = r.examId?.passMarks || Math.round(r.totalMarks * 0.4);
                return r.score >= passMarks;
            }).length;

            ResponseHandler.success(res, {
                student,
                results,
                stats: {
                    totalExams,
                    totalScore,
                    totalMaxScore,
                    averagePercentage,
                    passedExams,
                    failedExams: totalExams - passedExams
                }
            }, 'Student progress retrieved successfully');
        } catch (error) {
            next(error);
        }
    }
}

module.exports = ExamController;
