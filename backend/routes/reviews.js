import express from 'express';
import Review from '../models/Review.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/reviews/course/:courseId
// @desc    Get reviews for a course
// @access  Public
router.get('/course/:courseId', async (req, res) => {
  try {
    const reviews = await Review.find({ course: req.params.courseId })
      .populate('user', 'name profile.avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      reviews
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/reviews
// @desc    Create a review
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { courseId, rating, comment } = req.body;

    // Check if user is enrolled
    const enrollment = await Enrollment.findOne({
      user: req.user._id,
      course: courseId
    });

    if (!enrollment) {
      return res.status(403).json({ message: 'You must be enrolled to review this course' });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({
      user: req.user._id,
      course: courseId
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this course' });
    }

    const review = await Review.create({
      user: req.user._id,
      course: courseId,
      rating,
      comment
    });

    // Update course rating
    const course = await Course.findById(courseId);
    const reviews = await Review.find({ course: courseId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    course.rating.average = Math.round(avgRating * 10) / 10;
    course.rating.count = reviews.length;
    course.reviews.push(review._id);
    await course.save();

    res.status(201).json({
      success: true,
      review: await Review.findById(review._id).populate('user', 'name profile.avatar')
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/reviews/:id
// @desc    Update a review
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this review' });
    }

    const { rating, comment } = req.body;
    if (rating) review.rating = rating;
    if (comment !== undefined) review.comment = comment;

    await review.save();

    // Update course rating
    const course = await Course.findById(review.course);
    const reviews = await Review.find({ course: review.course });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    course.rating.average = Math.round(avgRating * 10) / 10;
    course.rating.count = reviews.length;
    await course.save();

    res.json({
      success: true,
      review: await Review.findById(review._id).populate('user', 'name profile.avatar')
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Delete a review
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    const courseId = review.course;
    await review.deleteOne();

    // Update course rating
    const course = await Course.findById(courseId);
    const reviews = await Review.find({ course: courseId });
    
    if (reviews.length > 0) {
      const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      course.rating.average = Math.round(avgRating * 10) / 10;
      course.rating.count = reviews.length;
    } else {
      course.rating.average = 0;
      course.rating.count = 0;
    }
    
    course.reviews = course.reviews.filter(r => r.toString() !== req.params.id);
    await course.save();

    res.json({
      success: true,
      message: 'Review deleted'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

