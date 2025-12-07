import express from 'express';
import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import Enrollment from '../models/Enrollment.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication and instructor role
router.use(protect);
router.use(authorize('instructor', 'admin'));

// @route   GET /api/instructor/dashboard
// @desc    Get instructor dashboard stats
// @access  Private (Instructor)
router.get('/dashboard', async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user._id });
    const totalStudents = await Enrollment.countDocuments({
      course: { $in: courses.map(c => c._id) }
    });
    const totalRevenue = await Enrollment.aggregate([
      {
        $match: {
          course: { $in: courses.map(c => c._id) }
        }
      },
      {
        $lookup: {
          from: 'courses',
          localField: 'course',
          foreignField: '_id',
          as: 'courseData'
        }
      },
      {
        $unwind: '$courseData'
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$courseData.price' }
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        totalCourses: courses.length,
        publishedCourses: courses.filter(c => c.isPublished).length,
        totalStudents,
        totalRevenue: totalRevenue[0]?.total || 0
      },
      courses
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/instructor/courses
// @desc    Get instructor's courses
// @access  Private (Instructor)
router.get('/courses', async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user._id })
      .populate('lessons')
      .populate('reviews')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      courses
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/instructor/courses/:courseId/lessons
// @desc    Add lesson to course
// @access  Private (Instructor)
router.post('/courses/:courseId/lessons', async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const lesson = await Lesson.create({
      ...req.body,
      course: req.params.courseId
    });

    course.lessons.push(lesson._id);
    
    // Update course duration
    const lessons = await Lesson.find({ course: req.params.courseId });
    course.duration = lessons.reduce((sum, l) => sum + l.duration, 0);
    
    await course.save();

    res.status(201).json({
      success: true,
      lesson
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/instructor/lessons/:lessonId
// @desc    Update lesson
// @access  Private (Instructor)
router.put('/lessons/:lessonId', async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId).populate('course');

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    if (lesson.course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updatedLesson = await Lesson.findByIdAndUpdate(
      req.params.lessonId,
      req.body,
      { new: true, runValidators: true }
    );

    // Update course duration
    const course = await Course.findById(lesson.course._id);
    const lessons = await Lesson.find({ course: lesson.course._id });
    course.duration = lessons.reduce((sum, l) => sum + l.duration, 0);
    await course.save();

    res.json({
      success: true,
      lesson: updatedLesson
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/instructor/lessons/:lessonId
// @desc    Delete lesson
// @access  Private (Instructor)
router.delete('/lessons/:lessonId', async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId).populate('course');

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    if (lesson.course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const courseId = lesson.course._id;
    await lesson.deleteOne();

    // Remove from course
    const course = await Course.findById(courseId);
    course.lessons = course.lessons.filter(l => l.toString() !== req.params.lessonId);
    
    // Update course duration
    const lessons = await Lesson.find({ course: courseId });
    course.duration = lessons.reduce((sum, l) => sum + l.duration, 0);
    await course.save();

    res.json({
      success: true,
      message: 'Lesson deleted'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/instructor/courses/:courseId/publish
// @desc    Publish/Unpublish course
// @access  Private (Instructor)
router.put('/courses/:courseId/publish', async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    course.isPublished = !course.isPublished;
    await course.save();

    res.json({
      success: true,
      course,
      message: course.isPublished ? 'Course published' : 'Course unpublished'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

