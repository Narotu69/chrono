const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// ── Helpers ──────────────────────────────────────────────────────────

/** Generate a signed JWT for the given user */
function signToken(userId) {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/** Generate a 6-digit numeric OTP */
function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/** Attach a new OTP to a user document (does NOT save) */
function attachOTP(user, purpose) {
  user.otpCode = generateOTP();
  user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  user.otpPurpose = purpose;
}

// ── POST /api/auth/register ──────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const user = new User({ name: name.trim(), email, password });
    attachOTP(user, 'verify');
    await user.save();

    // In production: send user.otpCode via email
    res.status(201).json({
      message: 'Account created! Please verify your email with the OTP sent to it.',
      email: user.email,
      devOtp: user.otpCode, // Remove in production after wiring up email
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ error: messages[0] });
    }
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

// ── POST /api/auth/verify-email ──────────────────────────────────────
router.post('/verify-email', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ error: 'Email is already verified.' });
    }

    if (
      !user.otpCode ||
      user.otpPurpose !== 'verify' ||
      user.otpCode !== String(otp).trim() ||
      !user.otpExpires ||
      new Date() > user.otpExpires
    ) {
      return res.status(400).json({ error: 'Invalid or expired OTP.' });
    }

    // Mark verified and clear OTP
    user.isEmailVerified = true;
    user.otpCode = null;
    user.otpExpires = null;
    user.otpPurpose = null;
    await user.save({ validateBeforeSave: false });

    const token = signToken(user._id);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error during email verification.' });
  }
});

// ── POST /api/auth/resend-otp ────────────────────────────────────────
router.post('/resend-otp', async (req, res) => {
  try {
    const { email, purpose } = req.body; // purpose: 'verify' | 'reset'
    if (!email || !purpose) {
      return res.status(400).json({ error: 'Email and purpose are required.' });
    }
    if (!['verify', 'reset'].includes(purpose)) {
      return res.status(400).json({ error: 'Invalid purpose.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      // Don't leak whether email exists
      return res.json({ message: 'If that email is registered, a new OTP has been sent.' });
    }

    if (purpose === 'verify' && user.isEmailVerified) {
      return res.status(400).json({ error: 'Email is already verified.' });
    }

    attachOTP(user, purpose);
    await user.save({ validateBeforeSave: false });

    // In production: send user.otpCode via email
    res.json({
      message: 'A new OTP has been sent to your email.',
      devOtp: user.otpCode, // Remove in production
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error while resending OTP.' });
  }
});

// ── POST /api/auth/login ─────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Block unverified users and resend a fresh OTP
    if (!user.isEmailVerified) {
      attachOTP(user, 'verify');
      await user.save({ validateBeforeSave: false });
      return res.status(403).json({
        error: 'Please verify your email before signing in.',
        requiresVerification: true,
        email: user.email,
        devOtp: user.otpCode, // Remove in production
      });
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// ── GET /api/auth/me ─────────────────────────────────────────────────
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ id: user._id, name: user.name, email: user.email });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// ── POST /api/auth/forgot-password ───────────────────────────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required.' });

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    // Always return 200 to avoid leaking whether an email exists
    if (!user) {
      return res.json({ message: 'If that email is registered, a reset OTP has been sent.' });
    }

    attachOTP(user, 'reset');
    await user.save({ validateBeforeSave: false });

    // In production: send user.otpCode via email
    res.json({
      message: 'A 6-digit OTP has been sent to your email.',
      devOtp: user.otpCode, // Remove in production after wiring up email
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error during password reset request.' });
  }
});

// ── POST /api/auth/reset-password ────────────────────────────────────
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: 'Email, OTP, and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (
      !user ||
      !user.otpCode ||
      user.otpPurpose !== 'reset' ||
      user.otpCode !== String(otp).trim() ||
      !user.otpExpires ||
      new Date() > user.otpExpires
    ) {
      return res.status(400).json({ error: 'Invalid or expired OTP.' });
    }

    user.password = newPassword;
    user.otpCode = null;
    user.otpExpires = null;
    user.otpPurpose = null;
    await user.save();

    res.json({ message: 'Password reset successfully. You can now sign in.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error during password reset.' });
  }
});

module.exports = router;
