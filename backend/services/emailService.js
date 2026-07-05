const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });
const nodemailer = require('nodemailer');
const CustomError = require('../utils/customError');

// Create a reusable transporter
function createTransporter() {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new CustomError('Email credentials are not configured. Set EMAIL_USER and EMAIL_PASS in backend/.env', 500);
    }

    if (process.env.SMTP_HOST) {
        // Explicit SMTP Configuration (Production)
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT || 587,
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
            family: 4, // Force IPv4 to prevent IPv6 routing blackholes
            tls: {
                rejectUnauthorized: false
            },
            connectionTimeout: 20000,
            greetingTimeout: 20000,
            socketTimeout: 30000,
            pool: true,
            maxConnections: 5,
            maxMessages: 100
        });
    } else {
        // Gmail Service (with App Password) - using explicit SSL on port 465 & IPv4
        return nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
            family: 4, // Force IPv4 (resolves 'Greeting never received' error on Windows/Node.js)
            tls: {
                rejectUnauthorized: false
            },
            connectionTimeout: 20000,
            greetingTimeout: 20000,
            socketTimeout: 30000
        });
    }
}

class EmailService {
    /**
     * Send a generic email with retry logic
     */
    static async sendMail(mailOptions, retries = 2) {
        let lastError = null;

        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                const transporter = createTransporter();
                await transporter.sendMail(mailOptions);
                console.log(`✅ Email sent successfully to ${mailOptions.to}${attempt > 0 ? ` (attempt ${attempt + 1})` : ''}`);
                return;
            } catch (error) {
                lastError = error;
                console.error(`❌ Email sending failed (attempt ${attempt + 1}/${retries + 1}):`, error.message);

                if (attempt < retries) {
                    const waitTime = Math.pow(2, attempt) * 1000;
                    console.log(`⏳ Retrying in ${waitTime}ms...`);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                }
            }
        }

        console.error("❌ All email sending attempts failed. Last error:", lastError.message);
        throw new CustomError(`Failed to send email after ${retries + 1} attempts: ${lastError.message}`, 500);
    }

    /**
     * Send invoice email (legacy method, kept for backward compatibility)
     */
    static async sendInvoiceEmail(mailOptions, retries = 2) {
        return EmailService.sendMail(mailOptions, retries);
    }

    /**
     * Send exam result notification to a student's guardian
     * @param {Object} params
     * @param {string} params.guardianEmail - Guardian's email address
     * @param {string} params.studentName  - Student's full name
     * @param {string} params.examTitle    - Title of the exam
     * @param {number} params.score        - Score obtained
     * @param {number} params.totalMarks   - Total marks possible
     * @param {number} params.correctAnswers - Number of correct answers
     * @param {number} params.wrongAnswers   - Number of wrong answers
     * @param {boolean} params.passed      - Whether the student passed
     * @param {string} params.profileLink  - Link to the student's profile/progress page
     */
    static async sendExamResultEmail({
        guardianEmail,
        studentName,
        examTitle,
        score,
        totalMarks,
        correctAnswers,
        wrongAnswers,
        passed,
        profileLink
    }, retries = 1) {
        const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
        const statusColor = passed ? '#00d287' : '#ff4d4d';
        const statusText = passed ? 'Passed ✅' : 'Needs Improvement ⚠️';
        const statusBg = passed ? 'rgba(0, 210, 135, 0.1)' : 'rgba(255, 77, 77, 0.1)';

        const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0a0e1a;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #111827; border-radius: 16px; overflow: hidden; margin-top: 20px; margin-bottom: 20px; border: 1px solid #1e293b;">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 32px 24px; text-align: center; border-bottom: 2px solid #00e0b0;">
            <h1 style="margin: 0; color: #00e0b0; font-size: 24px; font-weight: 800; letter-spacing: 1px;">
                📚 ScholarSphere
            </h1>
            <p style="margin: 8px 0 0; color: #94a3b8; font-size: 14px;">Exam Result Notification</p>
        </div>

        <!-- Greeting -->
        <div style="padding: 28px 24px 0;">
            <p style="color: #e2e8f0; font-size: 16px; margin: 0 0 8px;">
                Dear Guardian,
            </p>
            <p style="color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0;">
                This is to inform you that <strong style="color: #00e0b0;">${studentName}</strong> has completed an exam on ScholarSphere. Here are the results:
            </p>
        </div>

        <!-- Exam Title -->
        <div style="padding: 20px 24px;">
            <div style="background: #1e293b; border-radius: 12px; padding: 16px 20px; border-left: 4px solid #00e0b0;">
                <p style="margin: 0 0 4px; color: #94a3b8; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 700;">Exam</p>
                <p style="margin: 0; color: #f1f5f9; font-size: 18px; font-weight: 700;">${examTitle}</p>
            </div>
        </div>

        <!-- Score Circle -->
        <div style="text-align: center; padding: 0 24px 20px;">
            <div style="display: inline-block; width: 100px; height: 100px; border-radius: 50%; background: ${statusBg}; border: 3px solid ${statusColor}; line-height: 100px; text-align: center;">
                <span style="font-size: 32px; font-weight: 800; color: ${statusColor};">${percentage}%</span>
            </div>
            <p style="margin: 12px 0 0; font-size: 18px; font-weight: 700; color: ${statusColor};">${statusText}</p>
        </div>

        <!-- Stats Grid -->
        <div style="padding: 0 24px 24px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: separate; border-spacing: 8px;">
                <tr>
                    <td style="background: #1e293b; border-radius: 10px; padding: 16px; text-align: center; width: 25%;">
                        <p style="margin: 0; font-size: 24px; font-weight: 800; color: #00e0b0;">${score}</p>
                        <p style="margin: 4px 0 0; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Score</p>
                    </td>
                    <td style="background: #1e293b; border-radius: 10px; padding: 16px; text-align: center; width: 25%;">
                        <p style="margin: 0; font-size: 24px; font-weight: 800; color: #f1f5f9;">${totalMarks}</p>
                        <p style="margin: 4px 0 0; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Total</p>
                    </td>
                    <td style="background: #1e293b; border-radius: 10px; padding: 16px; text-align: center; width: 25%;">
                        <p style="margin: 0; font-size: 24px; font-weight: 800; color: #00d287;">${correctAnswers}</p>
                        <p style="margin: 4px 0 0; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Correct</p>
                    </td>
                    <td style="background: #1e293b; border-radius: 10px; padding: 16px; text-align: center; width: 25%;">
                        <p style="margin: 0; font-size: 24px; font-weight: 800; color: #ff4d4d;">${wrongAnswers}</p>
                        <p style="margin: 4px 0 0; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Wrong</p>
                    </td>
                </tr>
            </table>
        </div>

        <!-- CTA Button -->
        <div style="padding: 0 24px 28px; text-align: center;">
            <a href="${profileLink}" style="display: inline-block; background: linear-gradient(135deg, #00e0b0 0%, #00b894 100%); color: #000; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 14px; letter-spacing: 0.5px;">
                📊 View Full Progress Report
            </a>
        </div>

        <!-- Footer -->
        <div style="background: #0f172a; padding: 20px 24px; text-align: center; border-top: 1px solid #1e293b;">
            <p style="margin: 0 0 4px; color: #64748b; font-size: 12px;">
                This is an automated notification from ScholarSphere.
            </p>
            <p style="margin: 0; color: #475569; font-size: 11px;">
                © ${new Date().getFullYear()} ScholarSphere Learning Platform
            </p>
        </div>
    </div>
</body>
</html>`;

        const mailOptions = {
            from: `"ScholarSphere" <${process.env.EMAIL_USER}>`,
            to: guardianEmail,
            subject: `📝 Exam Result: ${studentName} scored ${score}/${totalMarks} on "${examTitle}"`,
            html: htmlContent
        };

        await EmailService.sendMail(mailOptions, retries);
    }
}

module.exports = EmailService;
