// routes/notesRoutes.js
const express = require('express');
const router = express.Router();
const NotesController = require('../controllers/notesController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Public: Get global notes (no auth required)
router.get('/global', NotesController.getGlobalNotes);

// Get notes for a specific course (enrolled students + admins/teachers)
router.get('/course/:courseId', authMiddleware, NotesController.getNotesByCourse);

// Get ALL notes — admin/teacher dashboard use only
router.get('/', authMiddleware, roleMiddleware(['teacher', 'moderator', 'admin']), NotesController.getAllNotes);

// Create note (Teacher+) — must supply courseId in body
router.post(
    '/',
    authMiddleware,
    roleMiddleware(['teacher', 'moderator', 'admin']),
    NotesController.createNote
);

// Update note
router.put('/:noteId', authMiddleware, roleMiddleware(['teacher', 'moderator', 'admin']), NotesController.updateNote);

// Delete note
router.delete('/:noteId', authMiddleware, roleMiddleware(['teacher', 'moderator', 'admin']), NotesController.deleteNote);

module.exports = router;