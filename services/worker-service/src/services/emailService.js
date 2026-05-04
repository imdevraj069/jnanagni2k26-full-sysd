const nodemailer = require('nodemailer');
const Logger = require('@jnanagni/logger');

const logger = new Logger('worker-service');

// Initialize email transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const emailService = {
  sendWelcomeEmail: async (email, name) => {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Welcome to Jnanagni!',
        html: `
          <h1>Welcome to Jnanagni Event Management Platform</h1>
          <p>Hi ${name},</p>
          <p>Your account has been created successfully!</p>
          <p>You can now login and start registering for events.</p>
          <p>Best regards,<br/>Jnanagni Team</p>
        `,
      };

      await transporter.sendMail(mailOptions);
      logger.info(`✅ Welcome email sent to ${email}`);
    } catch (error) {
      logger.error('Failed to send welcome email', { email, error: error.message });
    }
  },

  sendRegistrationConfirmation: async (email, eventName) => {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: `Registration Confirmed - ${eventName}`,
        html: `
          <h2>Registration Confirmed</h2>
          <p>Your registration for <strong>${eventName}</strong> has been confirmed.</p>
          <p>We look forward to seeing you at the event!</p>
        `,
      };

      await transporter.sendMail(mailOptions);
      logger.info(`✅ Registration confirmation sent to ${email}`);
    } catch (error) {
      logger.error('Failed to send registration email', { email, error: error.message });
    }
  },

  sendCertificateNotification: async (email, eventName, certificateId) => {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: `Certificate Ready - ${eventName}`,
        html: `
          <h2>Your Certificate is Ready!</h2>
          <p>Congratulations! Your certificate for <strong>${eventName}</strong> is ready.</p>
          <p>Certificate ID: ${certificateId}</p>
          <p>You can download it from your dashboard.</p>
        `,
      };

      await transporter.sendMail(mailOptions);
      logger.info(`✅ Certificate notification sent to ${email}`);
    } catch (error) {
      logger.error('Failed to send certificate email', { email, error: error.message });
    }
  },
};

module.exports = emailService;
