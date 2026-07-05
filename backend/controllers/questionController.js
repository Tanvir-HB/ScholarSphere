// controllers/questionController.js
const mongoose = require('mongoose');
const Question = require('../models/Question');
const Course = require('../models/Course');
const User = require('../models/User');
const ResponseHandler = require('../utils/responseHandler');
const CustomError = require('../utils/customError');

class QuestionController {

    // POST /api/questions — student submits a question
    static async createQuestion(req, res, next) {
        try {
            const { courseId, topic, description } = req.body;

            if (!courseId || !topic || !description) {
                throw new CustomError('courseId, topic, and description are required', 400);
            }

            if (!mongoose.Types.ObjectId.isValid(courseId)) {
                throw new CustomError('Invalid course ID', 400);
            }

            const course = await Course.findById(courseId);
            if (!course) throw new CustomError('Course not found', 404);

            // Check enrollment (admins/teachers can post without enrollment)
            const isPrivileged = ['admin', 'teacher', 'moderator'].includes(req.user.role);
            if (!isPrivileged) {
                const isEnrolled = req.user.purchasedCourses
                    .map(id => id.toString())
                    .includes(courseId);
                if (!isEnrolled) {
                    throw new CustomError('You must be enrolled in this course to ask questions', 403);
                }
            }

            // Collect uploaded image URLs (if any)
            const images = req.files ? req.files.map(f => f.path) : [];

            const question = new Question({
                courseId,
                userId: req.user._id,
                topic: topic.trim(),
                description: description.trim(),
                images,
            });

            await question.save();
            await question.populate('userId', 'name profileImage role');

            ResponseHandler.created(res, { question }, 'Question posted successfully');
        } catch (error) {
            next(error);
        }
    }

    // GET /api/questions/:courseId — get all questions for a course
    static async getQuestions(req, res, next) {
        try {
            const { courseId } = req.params;

            if (!mongoose.Types.ObjectId.isValid(courseId)) {
                throw new CustomError('Invalid course ID', 400);
            }

            const questions = await Question.find({ courseId })
                .populate('userId', 'name profileImage role schoolCollege school college')
                .populate('answers.userId', 'name profileImage role')
                .sort({ createdAt: -1 });

            ResponseHandler.success(res, { questions }, 'Questions retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    // POST /api/questions/:questionId/answer — teacher/admin answers
    static async answerQuestion(req, res, next) {
        try {
            const { questionId } = req.params;
            const { text } = req.body;

            if (!text || !text.trim()) {
                throw new CustomError('Answer text is required', 400);
            }

            if (!mongoose.Types.ObjectId.isValid(questionId)) {
                throw new CustomError('Invalid question ID', 400);
            }

            const question = await Question.findById(questionId);
            if (!question) throw new CustomError('Question not found', 404);

            question.answers.push({
                userId: req.user._id,
                text: text.trim(),
            });

            await question.save();
            await question.populate('userId', 'name profileImage role');
            await question.populate('answers.userId', 'name profileImage role');

            ResponseHandler.success(res, { question }, 'Answer posted successfully');
        } catch (error) {
            next(error);
        }
    }

    // PATCH /api/questions/:questionId/resolve — mark resolved
    static async resolveQuestion(req, res, next) {
        try {
            const { questionId } = req.params;

            if (!mongoose.Types.ObjectId.isValid(questionId)) {
                throw new CustomError('Invalid question ID', 400);
            }

            const question = await Question.findByIdAndUpdate(
                questionId,
                { isResolved: true },
                { new: true }
            ).populate('userId', 'name profileImage role')
             .populate('answers.userId', 'name profileImage role');

            if (!question) throw new CustomError('Question not found', 404);

            ResponseHandler.success(res, { question }, 'Question marked as resolved');
        } catch (error) {
            next(error);
        }
    }

    // DELETE /api/questions/:questionId — delete a question (owner or admin)
    static async deleteQuestion(req, res, next) {
        try {
            const { questionId } = req.params;

            if (!mongoose.Types.ObjectId.isValid(questionId)) {
                throw new CustomError('Invalid question ID', 400);
            }

            const question = await Question.findById(questionId);
            if (!question) throw new CustomError('Question not found', 404);

            const isOwner = question.userId.toString() === req.user._id.toString();
            const isAdmin = ['admin', 'moderator'].includes(req.user.role);

            if (!isOwner && !isAdmin) {
                throw new CustomError('Not authorized to delete this question', 403);
            }

            await question.deleteOne();
            ResponseHandler.success(res, {}, 'Question deleted successfully');
        } catch (error) {
            next(error);
        }
    }
}

module.exports = QuestionController;
