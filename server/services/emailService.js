/**
 * Email Service (Stub)
 * 
 * This module provides a placeholder email sending interface.
 * To enable real emails, configure one of the following:
 * 
 * Option A: Nodemailer (SMTP)
 *   - Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS in .env
 * 
 * Option B: EmailJS (client-side)
 *   - Set EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY in .env
 * 
 * For now, all email calls are logged to the console.
 */

const sendEmail = async ({ to, subject, html, text }) => {
  // Stub: Log the email instead of sending
  console.log(`📧 [Email Stub] To: ${to} | Subject: ${subject}`);

  // Uncomment below to enable Nodemailer:
  // const nodemailer = require('nodemailer');
  // const transporter = nodemailer.createTransport({
  //   host: process.env.SMTP_HOST,
  //   port: process.env.SMTP_PORT,
  //   auth: {
  //     user: process.env.SMTP_USER,
  //     pass: process.env.SMTP_PASS
  //   }
  // });
  // await transporter.sendMail({ from: process.env.SMTP_USER, to, subject, html, text });

  return { success: true, message: 'Email logged (stub mode)' };
};

/**
 * Send dose reminder email
 */
const sendDoseReminder = async (user, medicine, time) => {
  return sendEmail({
    to: user.email,
    subject: `💊 Reminder: Time to take ${medicine.medicineName}`,
    html: `
      <h2>Medicine Reminder</h2>
      <p>Hi ${user.name},</p>
      <p>It's time to take your <strong>${medicine.medicineName}</strong> (${medicine.dosage}).</p>
      <p>Scheduled time: ${time}</p>
      <br>
      <p>— MediTrack AI</p>
    `
  });
};

/**
 * Send risk alert to caregiver/doctor
 */
const sendRiskAlert = async (recipient, patient, riskLevel, score) => {
  return sendEmail({
    to: recipient.email,
    subject: `⚠️ Risk Alert: ${patient.name} is ${riskLevel} risk`,
    html: `
      <h2>Patient Risk Alert</h2>
      <p>Hi ${recipient.name},</p>
      <p>Your patient <strong>${patient.name}</strong> has been classified as <strong>${riskLevel.toUpperCase()} RISK</strong>.</p>
      <p>Current adherence score: ${score}%</p>
      <p>Please review their medication adherence on MediTrack AI.</p>
      <br>
      <p>— MediTrack AI</p>
    `
  });
};

/**
 * Send weekly adherence digest
 */
const sendWeeklyDigest = async (user, weeklyData) => {
  return sendEmail({
    to: user.email,
    subject: `📊 Your Weekly Adherence Report`,
    html: `
      <h2>Weekly Adherence Summary</h2>
      <p>Hi ${user.name},</p>
      <p>Here's your medication adherence report for the past week:</p>
      <ul>
        <li>Doses taken: ${weeklyData.taken}</li>
        <li>Doses missed: ${weeklyData.missed}</li>
        <li>Average adherence: ${weeklyData.avgAdherence}%</li>
      </ul>
      <br>
      <p>— MediTrack AI</p>
    `
  });
};

module.exports = { sendEmail, sendDoseReminder, sendRiskAlert, sendWeeklyDigest };
