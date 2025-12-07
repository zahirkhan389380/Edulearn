import express from 'express';
import Order from '../models/Order.js';
import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import Stripe from 'stripe';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');

// @route   POST /api/orders
// @desc    Create order and payment session
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { courses } = req.body;

    if (!courses || courses.length === 0) {
      return res.status(400).json({ message: 'No courses in order' });
    }

    // Get course details and calculate total
    const courseDetails = await Course.find({ _id: { $in: courses } });
    const totalAmount = courseDetails.reduce((sum, course) => sum + course.price, 0);

    // Create order
    const order = await Order.create({
      user: req.user._id,
      courses: courseDetails.map(course => ({
        course: course._id,
        price: course.price
      })),
      totalAmount,
      paymentStatus: 'pending'
    });

    // Create Stripe checkout session
    if (totalAmount > 0 && process.env.STRIPE_SECRET_KEY) {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: courseDetails.map(course => ({
          price_data: {
            currency: 'usd',
            product_data: {
              name: course.title,
              description: course.description.substring(0, 100)
            },
            unit_amount: Math.round(course.price * 100)
          },
          quantity: 1
        })),
        mode: 'payment',
        success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/success?orderId=${order._id}`,
        cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/cart`,
        metadata: {
          orderId: order._id.toString()
        }
      });

      order.stripeSessionId = session.id;
      await order.save();

      res.json({
        success: true,
        order,
        sessionId: session.id,
        url: session.url
      });
    } else {
      // Free courses - auto enroll
      order.paymentStatus = 'completed';
      order.paidAt = new Date();
      await order.save();

      // Create enrollments
      for (const course of courseDetails) {
        await Enrollment.create({
          user: req.user._id,
          course: course._id
        });

        // Update user enrolled courses
        await User.findByIdAndUpdate(req.user._id, {
          $addToSet: { 'enrolledCourses': { course: course._id, enrolledAt: new Date() } }
        });

        // Update course enrollment count
        await Course.findByIdAndUpdate(course._id, {
          $inc: { studentsEnrolled: 1 }
        });
      }

      res.json({
        success: true,
        order,
        message: 'Enrolled in free courses'
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/orders/verify/:orderId
// @desc    Verify payment and complete order
// @access  Private
router.post('/verify/:orderId', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Verify with Stripe if payment session exists
    if (order.stripeSessionId) {
      const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
      
      if (session.payment_status === 'paid' && order.paymentStatus === 'pending') {
        order.paymentStatus = 'completed';
        order.paidAt = new Date();
        order.transactionId = session.payment_intent;
        await order.save();

        // Create enrollments
        for (const courseItem of order.courses) {
          const existingEnrollment = await Enrollment.findOne({
            user: req.user._id,
            course: courseItem.course
          });

          if (!existingEnrollment) {
            await Enrollment.create({
              user: req.user._id,
              course: courseItem.course
            });

            // Update user enrolled courses
            await User.findByIdAndUpdate(req.user._id, {
              $addToSet: { 'enrolledCourses': { course: courseItem.course, enrolledAt: new Date() } }
            });

            // Update course enrollment count
            await Course.findByIdAndUpdate(courseItem.course, {
              $inc: { studentsEnrolled: 1 }
            });
          }
        }
      }
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/orders
// @desc    Get user's orders
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('courses.course')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

