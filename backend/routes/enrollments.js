import express from 'express';
import Enrollment from '../models/Enrollment.js';
import Lesson from '../models/Lesson.js';
import Course from '../models/Course.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/enrollments
// @desc    Get user's enrollments
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user._id })
      .populate('course')
      .populate('progress.completedLessons')
      .populate('progress.lastAccessedLesson')
      .sort({ enrolledAt: -1 });

    res.json({
      success: true,
      enrollments
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/enrollments/:courseId
// @desc    Get enrollment for specific course
// @access  Private
router.get('/:courseId', protect, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      user: req.user._id,
      course: req.params.courseId
    })
      .populate('course')
      .populate({
        path: 'course',
        populate: {
          path: 'lessons',
          options: { sort: { order: 1 } }
        }
      })
      .populate('progress.completedLessons')
      .populate('progress.lastAccessedLesson');

    if (!enrollment) {
      return res.status(404).json({ message: 'Not enrolled in this course' });
    }

    res.json({
      success: true,
      enrollment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/enrollments/:courseId/progress
// @desc    Update course progress
// @access  Private
router.put('/:courseId/progress', protect, async (req, res) => {
  try {
    const { lessonId, completed } = req.body;

    let enrollment = await Enrollment.findOne({
      user: req.user._id,
      course: req.params.courseId
    });

    if (!enrollment) {
      return res.status(404).json({ message: 'Not enrolled in this course' });
    }

    // Update last accessed lesson
    if (lessonId) {
      enrollment.progress.lastAccessedLesson = lessonId;
    }

    // Mark lesson as completed
    if (completed && lessonId) {
      if (!enrollment.progress.completedLessons.includes(lessonId)) {
        enrollment.progress.completedLessons.push(lessonId);
      }
    }

    // Calculate completion percentage
    const course = await Course.findById(req.params.courseId).populate('lessons');
    const totalLessons = course.lessons.length;
    const completedLessons = enrollment.progress.completedLessons.length;
    enrollment.progress.completionPercentage = totalLessons > 0 
      ? Math.round((completedLessons / totalLessons) * 100) 
      : 0;

    // Check if course is completed
    if (enrollment.progress.completionPercentage === 100 && !enrollment.isCompleted) {
      enrollment.isCompleted = true;
      enrollment.completedAt = new Date();
    }

    await enrollment.save();

    res.json({
      success: true,
      enrollment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

