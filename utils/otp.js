// Generate a 6-digit OTP
const generateOTP = () => {
  return Math.floor(1000 + Math.random() * 9000).toString()};

// Send OTP via Twilio SMS (lazy init — only runs when called)
const sendOTP = async (phone, otp) => {
  const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;

  // DEV MODE: if Twilio not configured, just log OTP to console
  const sid   = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;

  if (!sid || sid.startsWith('AC') === false || !token || token === 'your_twilio_auth_token') {
    console.log(`\n📱 [DEV MODE] OTP for ${formattedPhone}: ${otp}\n`);
    return { success: true };
  }

  try {
    const twilio = require('twilio');
    const client = twilio(sid, token);
    const message = await client.messages.create({
      body: `Your SwiftMed OTP is: ${otp}. Valid for ${process.env.OTP_EXPIRY_MINUTES || 10} minutes. Do not share this with anyone.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: formattedPhone,
    });
    console.log(`✅ OTP sent to ${formattedPhone}: SID ${message.sid}`);
    return { success: true };
  } catch (err) {
    console.error('❌ Twilio error:', err.message);
    throw new Error('Failed to send OTP. Try again.');
  }
};

// OTP expiry time (default 10 min)
const getOTPExpiry = () => {
  const minutes = parseInt(process.env.OTP_EXPIRY_MINUTES || '10');
  return new Date(Date.now() + minutes * 60 * 1000);
};

module.exports = { generateOTP, sendOTP, getOTPExpiry };
