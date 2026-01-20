import nodemailer from 'nodemailer';
import { generateOrderEmail } from '../utils/emailTemplates';

class EmailService {
    private transporter;

    constructor() {
        // Create reusable transporter object using the default SMTP transport
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    async sendEmail(to: string, subject: string, html: string) {
        try {
            if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
                console.warn("SMTP credentials not found. Skipping email sending.");
                return;
            }

            const info = await this.transporter.sendMail({
                from: `"${process.env.SMTP_FROM_NAME || 'Dylan Biotech'}" <${process.env.SMTP_USER}>`,
                to,
                subject,
                html,
            });

            console.log("Message sent: %s", info.messageId);
            return info;
        } catch (error) {
            console.error("Error sending email:", error);
            // Don't throw error to prevent breaking order flow
            return null;
        }
    }

    async sendOrderConfirmation(order: any, userEmail: string) {
        const html = generateOrderEmail(order);
        const subject = `Order Confirmation #${order._id}`;
        return this.sendEmail(userEmail, subject, html);
    }
}

export const emailService = new EmailService();
