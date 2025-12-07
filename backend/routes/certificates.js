import express from 'express';
import Certificate from '../models/Certificate.js';
import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/certificates
// @desc    Get user's certificates
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const certificates = await Certificate.find({ user: req.user._id })
      .populate('course')
      .sort({ issueDate: -1 });

    res.json({
      success: true,
      certificates
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/certificates/:id
// @desc    Get single certificate
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate('course')
      .populate('user', 'name email');

    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }

    if (certificate.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({
      success: true,
      certificate
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/certificates/generate/:courseId
// @desc    Generate certificate for completed course
// @access  Private
router.post('/generate/:courseId', protect, async (req, res) => {
  try {
    // Check if enrollment exists and is completed
    const enrollment = await Enrollment.findOne({
      user: req.user._id,
      course: req.params.courseId
    });

    if (!enrollment) {
      return res.status(404).json({ message: 'Not enrolled in this course' });
    }

    if (!enrollment.isCompleted) {
      return res.status(400).json({ message: 'Course not completed yet' });
    }

    // Check if certificate already exists
    const existingCertificate = await Certificate.findOne({
      user: req.user._id,
      course: req.params.courseId
    });

    if (existingCertificate) {
      return res.json({
        success: true,
        certificate: existingCertificate,
        message: 'Certificate already exists'
      });
    }

    // Create certificate
    const certificate = await Certificate.create({
      user: req.user._id,
      course: req.params.courseId
    });

    // Add to user's certificates
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { certificates: certificate._id }
    });

    // Add to user's completed courses
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { completedCourses: req.params.courseId }
    });

    const populatedCertificate = await Certificate.findById(certificate._id)
      .populate('course')
      .populate('user', 'name email');

    res.status(201).json({
      success: true,
      certificate: populatedCertificate,
      message: 'Certificate generated successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/certificates/verify/:verificationCode
// @desc    Verify certificate
// @access  Public
router.get('/verify/:verificationCode', async (req, res) => {
  try {
    const certificate = await Certificate.findOne({
      verificationCode: req.params.verificationCode
    })
      .populate('course')
      .populate('user', 'name email');

    if (!certificate) {
      return res.status(404).json({ message: 'Invalid verification code' });
    }

    res.json({
      success: true,
      certificate,
      valid: true
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

