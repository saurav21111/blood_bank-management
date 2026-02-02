import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

/**
 * EMAIL CONFIGURATION
 * Setup Nodemailer for sending verification codes.
 */
const transporter = nodemailer.createTransport({
    service: 'gmail', // Change this if using a different provider
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

/**
 * Helper to send verification emails
 */
export const sendVerificationEmail = async (email, otp) => {
    try {
        const mailOptions = {
            from: `"LifeFlow Security" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Verification Code - LifeFlow Access',
            html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                    <h2 style="color: #dc2626; text-align: center;">LifeFlow Security</h2>
                    <p>Hello,</p>
                    <p>Your identity was used to sign in to LifeFlow. Use the verification code below to complete your access:</p>
                    <div style="background: #f4f4f4; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 10px; color: #111; margin: 20px 0; border-radius: 8px;">
                        ${otp}
                    </div>
                    <p>This code will expire in 5 minutes. If you did not request this, please secure your account immediately.</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                    <p style="font-size: 12px; color: #888; text-align: center;">Experimental Blood Bank Management System - Alpha Build</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ Verification email sent to ${email}`);
        return true;
    } catch (error) {
        console.error('❌ Failed to send email:', error);
        return false;
    }
};

export default transporter;
