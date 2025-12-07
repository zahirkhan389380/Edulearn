import express from 'express';
import User from '../models/User.js';
import Course from '../models/Course.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/wishlist
// @desc    Get user's wishlist
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    
    res.json({
      success: true,
      wishlist: user.wishlist
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/wishlist/:courseId
// @desc    Add course to wishlist
// @access  Private
router.post('/:courseId', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const user = await User.findById(req.user._id);

    if (user.wishlist.includes(req.params.courseId)) {
      return res.status(400).json({ message: 'Course already in wishlist' });
    }

    user.wishlist.push(req.params.courseId);
    await user.save();

    res.json({
      success: true,
      message: 'Course added to wishlist',
      wishlist: user.wishlist
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/wishlist/:courseId
// @desc    Remove course from wishlist
// @access  Private
router.delete('/:courseId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    user.wishlist = user.wishlist.filter(
      courseId => courseId.toString() !== req.params.courseId
    );
    
    await user.save();

    res.json({
      success: true,
      message: 'Course removed from wishlist',
      wishlist: user.wishlist
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

