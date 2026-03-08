const User = require('../models/User');
const { generateOTP, sendOTP, getOTPExpiry } = require('../utils/otp');
const { generateToken } = require('../utils/jwt');

// @desc   Send OTP to phone
// @route  POST /api/auth/send-otp
// @access Public
exports.sendOTPController = async (req, res, next) => {
  try {
    const { phone, role = 'customer' } = req.body;

    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Enter a valid 10-digit Indian mobile number.' });
    }

    // Find or create user
    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({ phone, role });
    }

    // Generate OTP
    const otp = generateOTP();
    user.otp = { code: otp, expiresAt: getOTPExpiry() };
    await user.save();

    // Send via Twilio
    await sendOTP(phone, otp);

    res.status(200).json({
      success: true,
      message: `OTP sent to +91${phone}`,
    });
  } catch (err) {
    next(err);
  }
};

// @desc   Verify OTP and login
// @route  POST /api/auth/verify-otp
// @access Public
exports.verifyOTPController = async (req, res, next) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: 'Phone and OTP are required.' });
    }

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found. Please request OTP first.' });
    }

    if (!user.otp?.code) {
      return res.status(400).json({ success: false, message: 'No OTP requested. Please request a new OTP.' });
    }

    if (new Date() > user.otp.expiresAt) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    if (user.otp.code !== otp.toString()) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' });
    }

    // Clear OTP after successful verification
    user.otp = undefined;
    await user.save();

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        address: user.address,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc   Get current user
// @route  GET /api/auth/me
// @access Private
exports.getMe = async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
};

// @desc   Update profile
// @route  PUT /api/auth/profile
// @access Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, address, pincode } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, address, pincode },
      { new: true, runValidators: true }
    ).select('-otp');
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};
