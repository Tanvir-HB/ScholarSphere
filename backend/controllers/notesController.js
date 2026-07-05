// controllers/notesController.js
const Note = require('../models/Notes');
const Enrollment = require('../models/Enrollment');
const ResponseHandler = require('../utils/responseHandler');

class NotesController {

    // Create Note — courseId optional (null = global)
    static async createNote(req, res) {
        try {
            const { title, content, fileUrl, courseId, isGlobal } = req.body;

            if (!title || !fileUrl) {
                return ResponseHandler.error(res, 'Title and Google Drive link are required', 400);
            }
            // Must be either course-specific OR global, not neither
            if (!courseId && !isGlobal) {
                return ResponseHandler.error(res, 'Please select a course OR mark the note as global', 400);
            }

            const note = new Note({
                title,
                content: content || '',
                fileUrl,
                courseId: courseId || null,
                isGlobal: isGlobal || false,
                createdBy: req.user._id
            });

            await note.save();
            await note.populate('createdBy', 'name role');
            if (note.courseId) await note.populate('courseId', 'title');

            ResponseHandler.created(res, { note }, 'Note created successfully');
        } catch (error) {
            ResponseHandler.error(res, error.message || 'Failed to create note', 500);
        }
    }

    // Get Global Notes — anyone (no auth required)
    static async getGlobalNotes(req, res) {
        try {
            const notes = await Note.find({ isGlobal: true })
                .populate('createdBy', 'name role')
                .sort({ createdAt: -1 });

            ResponseHandler.success(res, { notes }, 'Global notes retrieved successfully');
        } catch (error) {
            ResponseHandler.error(res, 'Failed to fetch global notes', 500);
        }
    }

    // Get Notes for a specific course (enrolled students only)
    static async getNotesByCourse(req, res) {
        try {
            const { courseId } = req.params;
            const userId = req.user._id;
            const userRole = req.user.role;

            // Admins and teachers can always view
            if (!['admin', 'teacher', 'moderator'].includes(userRole)) {
                // Students must be enrolled — Enrollment model uses 'user' field (not 'student')
                const enrollment = await Enrollment.findOne({
                    user: userId,
                    course: courseId
                });
                if (!enrollment) {
                    return ResponseHandler.error(res, 'You must be enrolled in this course to view its notes', 403);
                }
            }

            const notes = await Note.find({ courseId })
                .populate('createdBy', 'name role')
                .sort({ createdAt: -1 });

            ResponseHandler.success(res, { notes }, 'Notes retrieved successfully');
        } catch (error) {
            ResponseHandler.error(res, 'Failed to fetch notes', 500);
        }
    }

    // Get All Notes — admin/teacher dashboard
    static async getAllNotes(req, res) {
        try {
            const userRole = req.user?.role;
            if (!['admin', 'teacher', 'moderator'].includes(userRole)) {
                return ResponseHandler.error(res, 'Access denied', 403);
            }

            const notes = await Note.find()
                .populate('createdBy', 'name role')
                .populate('courseId', 'title')
                .sort({ createdAt: -1 });

            ResponseHandler.success(res, { notes }, 'Notes retrieved successfully');
        } catch (error) {
            ResponseHandler.error(res, 'Failed to fetch notes', 500);
        }
    }

    // Update Note
    static async updateNote(req, res) {
        try {
            const { noteId } = req.params;
            const updates = req.body;

            const note = await Note.findById(noteId);
            if (!note) return ResponseHandler.error(res, 'Note not found', 404);

            if (note.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
                return ResponseHandler.error(res, 'Unauthorized', 403);
            }

            Object.keys(updates).forEach(key => {
                if (updates[key] !== undefined) note[key] = updates[key];
            });

            note.updatedAt = Date.now();
            await note.save();
            await note.populate('createdBy', 'name role');
            if (note.courseId) await note.populate('courseId', 'title');

            ResponseHandler.success(res, { note }, 'Note updated');
        } catch (error) {
            ResponseHandler.error(res, 'Update failed', 500);
        }
    }

    // Delete Note
    static async deleteNote(req, res) {
        try {
            const { noteId } = req.params;
            const note = await Note.findById(noteId);

            if (!note) return ResponseHandler.error(res, 'Note not found', 404);

            if (note.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
                return ResponseHandler.error(res, 'Unauthorized', 403);
            }

            await Note.findByIdAndDelete(noteId);
            ResponseHandler.success(res, {}, 'Note deleted');
        } catch (error) {
            ResponseHandler.error(res, 'Delete failed', 500);
        }
    }
}

module.exports = NotesController;