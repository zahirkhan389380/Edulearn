import express from 'express';
import Course from '../models/Course.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// In-memory cart storage (in production, use Redis or database)
const carts = new Map();

// @route   GET /api/cart
// @desc    Get user's cart
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const cart = carts.get(userId) || { courses: [], totalAmount: 0 };

    // Populate course details
    const courseIds = cart.courses.map(c => c.courseId);
    const courses = await Course.find({ _id: { $in: courseIds } })
      .populate('instructor', 'name');

    const cartWithDetails = {
      courses: cart.courses.map(cartItem => {
        const course = courses.find(c => c._id.toString() === cartItem.courseId);
        return {
          courseId: cartItem.courseId,
          course: course,
          price: cartItem.price
        };
      }),
      totalAmount: cart.totalAmount
    };

    res.json({
      success: true,
      cart: cartWithDetails
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/cart
// @desc    Add course to cart
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user._id.toString();

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    let cart = carts.get(userId) || { courses: [], totalAmount: 0 };

    // Check if course already in cart
    if (cart.courses.some(c => c.courseId === courseId)) {
      return res.status(400).json({ message: 'Course already in cart' });
    }

    cart.courses.push({
      courseId: courseId,
      price: course.price
    });

    cart.totalAmount = cart.courses.reduce((sum, item) => sum + item.price, 0);
    carts.set(userId, cart);

    res.json({
      success: true,
      message: 'Course added to cart',
      cart
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/cart/:courseId
// @desc    Remove course from cart
// @access  Private
router.delete('/:courseId', protect, async (req, res) => {
  try {
    const userId = req.user._id.toString();
    let cart = carts.get(userId) || { courses: [], totalAmount: 0 };

    cart.courses = cart.courses.filter(c => c.courseId !== req.params.courseId);
    cart.totalAmount = cart.courses.reduce((sum, item) => sum + item.price, 0);
    
    carts.set(userId, cart);

    res.json({
      success: true,
      message: 'Course removed from cart',
      cart
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/cart
// @desc    Clear cart
// @access  Private
router.delete('/', protect, async (req, res) => {
  try {
    const userId = req.user._id.toString();
    carts.delete(userId);

    res.json({
      success: true,
      message: 'Cart cleared'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

