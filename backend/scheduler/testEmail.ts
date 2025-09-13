import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

async function testEmail() {
  const transporter = nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  try {
    // Send test email
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: process.env.SMTP_USER, // Send to yourself for testing
      subject: 'Test Email - Mental Wellness App',
      text: 'This is a test email to verify SMTP configuration is working correctly.',
    });
    
    console.log('✅ Test email sent successfully!');
    console.log('SMTP configuration is working correctly.');
  } catch (error) {
    console.error('❌ Failed to send test email:', error);
    console.log('\nTroubleshooting tips:');
    console.log('1. Check your .env file has correct SMTP settings');
    console.log('2. For Gmail, make sure you have 2FA enabled and are using an App Password');
    console.log('3. Check your firewall/antivirus isn\'t blocking the connection');
  }
}

testEmail(); 