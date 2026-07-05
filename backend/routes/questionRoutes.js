const express = require('express');
const router = express.Router();
const QuestionController = require('../controllers/questionController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const uploadQuestion = require('../middleware/uploadQuestion');

// Create a question (any enrolled student or admin/teacher)
router.post(
    '/',
    authMiddleware,
    uploadQuestion.array('images', 3),
    QuestionController.createQuestion
);

// Get all questions for a course (must be logged in)
router.get('/:courseId', authMiddleware, QuestionController.getQuestions);

// Answer a question (teacher/admin/moderator)
router.post(
    '/:questionId/answer',
    authMiddleware,
    roleMiddleware(['admin', 'teacher', 'moderator']),
    QuestionController.answerQuestion
);

// Mark resolved (teacher/admin)
router.patch(
    '/:questionId/resolve',
    authMiddleware,
    roleMiddleware(['admin', 'teacher', 'moderator']),
    QuestionController.resolveQuestion
);

// Delete question (owner or admin)
router.delete('/:questionId', authMiddleware, QuestionController.deleteQuestion);

module.exports = router;
