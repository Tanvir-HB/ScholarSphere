const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const { verifyToken, isAdmin, isTeacher } = require('../middleware/authMiddleware');

/**
 * @route   GET /api/stats/summary
 * @desc    Get summary stats for instructor dashboard (totalUsers, totalCourses, totalEnrollments, totalRevenue)
 * @access  Private/Teacher+Admin
 */
router.get('/summary', verifyToken, isTeacher, statsController.getSummaryStats);

/**
 * @route   GET /api/stats/dashboard
 * @desc    Get dashboard statistics (admin only)
 * @access  Private/Admin
 */
router.get('/dashboard', verifyToken, isAdmin, statsController.getDashboardStats);

/**
 * @route   GET /api/stats/revenue
 * @desc    Get revenue analytics with time period
 * @access  Private/Admin
 */
router.get('/revenue', verifyToken, isAdmin, statsController.getRevenueAnalytics);

/**
 * @route   GET /api/stats/students
 * @desc    Get student growth analytics
 * @access  Private/Admin
 */
router.get('/students', verifyToken, isAdmin, statsController.getStudentGrowth);

module.exports = router;
