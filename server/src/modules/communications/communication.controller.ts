/**
 * Contact Form & Newsletter Controller
 * 
 * WORKFLOW: Contact Form Submission
 * ================================
 * 
 * ┌─────────────┐     POST /api/communications/contact     ┌─────────────────┐
 * │   Client    │ ───────────────────────────────────────> │   Controller    │
 * │  (Contact   │                                          │  (This File)    │
 * │   Page)     │                                          └────────┬────────┘
 * └─────────────┘                                                   │
 *                                                                   ▼
 *                                                          ┌─────────────────┐
 *                                                          │  1. Validate    │
 *                                                          │     Input       │
 *                                                          │  (name, email,  │
 *                                                          │  subject, msg)  │
 *                                                          └────────┬────────┘
 *                                                                   │
 *                                                                   ▼
 *                                                          ┌─────────────────┐
 *                                                          │  2. Check Env   │
 *                                                          │   SUPPORT_EMAIL │
 *                                                          └────────┬────────┘
 *                                                                   │
 *                                                                   ▼
 *                                                          ┌─────────────────┐
 *                                                          │  3. Send Email  │
 *                                                          │   to Support    │
 *                                                          │  (via Gmail/    │
 *                                                          │   SMTP)         │
 *                                                          └────────┬────────┘
 *                                                                   │
 *                                                                   ▼
 *                                                          ┌─────────────────┐
 *                                                          │  4. Send Email  │
 *                                                          │   to User       │
 *                                                          │  (Confirmation) │
 *                                                          └────────┬────────┘
 *                                                                   │
 *                                                                   ▼
 * ┌─────────────┐     { success: true, message: "Sent" }   ┌─────────────────┐
 * │   Client    │ <─────────────────────────────────────── │  5. Response    │
 * │             │                                          │                 │
 * └─────────────┘                                          └─────────────────┘
 * 
 * EMAIL FLOW:
 * ==========
 * User submits form ──> Support receives email ──> User receives confirmation
 *                           (HTML template)            (HTML template)
 * 
 * ERROR HANDLING:
 * ==============
 * - Missing fields: 400 Bad Request
 * - Invalid email: 400 Bad Request
 * - Missing SUPPORT_EMAIL env: 500 Server Error
 * - Email send failure: 500 Server Error
 * 
 * RATE LIMITING:
 * =============
 * Uses publicCheckLimiter middleware (configurable requests per window)
 * Prevents spam/abuse of contact form
 */

import { Request, Response } from 'express';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { sendEmail } from './services/email.service';
import logger from '../core/utils/logger';
import { NewsletterSubscriber } from './models/newsletter-subscriber.model';
import { ContactMessage } from './models/contact-message.model';

export interface ContactFormData {
    name: string;
    email: string;
    subject: string;
    message: string;
}

/**
 * @desc    Submit contact form
 * @route   POST /api/communications/contact
 * @access  Public
 */
export const submitContactForm = catchAsync(async (req: Request, res: Response) => {
    const { name, email, subject, message } = req.body as ContactFormData;

    // Validate required fields
    if (!name || !email || !subject || !message) {
        return res.status(400).json({
            success: false,
            message: 'All fields are required: name, email, subject, message',
            statusCode: 400,
        });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid email address',
            statusCode: 400,
        });
    }

    // Validate message length
    if (message.length < 10) {
        return res.status(400).json({
            success: false,
            message: 'Message must be at least 10 characters long',
            statusCode: 400,
        });
    }

    // Save to database
    try {
        const savedMessage = await ContactMessage.create({
            name,
            email: email.toLowerCase(),
            subject,
            message,
        });
        logger.info(`Contact message saved to DB with ID: ${savedMessage._id}`);
    } catch (dbError) {
        logger.error('Failed to save contact message to DB:', dbError);
        // We log the error but proceed with sending the email so the user request isn't lost completely
    }

    const supportEmail = process.env.SUPPORT_EMAIL || process.env.EMAIL_USER;

    if (!supportEmail) {
        logger.error('Support email not configured');
        return res.status(500).json({
            success: false,
            message: 'Unable to process request. Please try again later.',
            statusCode: 500,
        });
    }

    // Send email to support team
    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Contact Form Submission</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background-color: #6260FF; color: #ffffff; padding: 30px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 300; letter-spacing: 1px; }
        .content { padding: 40px 30px; }
        .field { margin-bottom: 20px; }
        .field-label { font-weight: bold; color: #6260FF; margin-bottom: 5px; }
        .field-value { color: #333; }
        .message-box { background-color: #f9f9f9; padding: 20px; border-radius: 8px; border-left: 4px solid #6260FF; }
        .footer { background-color: #f4f4f4; padding: 30px; text-align: center; font-size: 12px; color: #888; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>New Contact Form Submission</h1>
        </div>
        <div class="content">
            <div class="field">
                <div class="field-label">From:</div>
                <div class="field-value">${name} (${email})</div>
            </div>
            <div class="field">
                <div class="field-label">Subject:</div>
                <div class="field-value">${subject}</div>
            </div>
            <div class="field">
                <div class="field-label">Message:</div>
                <div class="message-box">${message.replace(/\n/g, '<br>')}</div>
            </div>
            <div class="field" style="margin-top: 30px; font-size: 12px; color: #888;">
                Submitted on: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
            </div>
        </div>
        <div class="footer">
            <p>This email was sent from the DylanBiotech contact form.</p>
        </div>
    </div>
</body>
</html>
    `;

    try {
        await sendEmail({
            to: supportEmail,
            subject: `[Contact Form] ${subject}`,
            html: emailHtml,
            text: `New contact form submission from ${name} (${email})\n\nSubject: ${subject}\n\nMessage:\n${message}`,
        });

        // Send confirmation email to user
        const confirmationHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Thank You for Contacting Us</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background-color: #6260FF; color: #ffffff; padding: 30px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 300; letter-spacing: 1px; }
        .content { padding: 40px 30px; }
        .message { margin-bottom: 30px; }
        .details { background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
        .button { display: inline-block; background-color: #6260FF; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 4px; margin-top: 20px; font-weight: bold; }
        .footer { background-color: #f4f4f4; padding: 30px; text-align: center; font-size: 12px; color: #888; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Thank You for Reaching Out!</h1>
        </div>
        <div class="content">
            <div class="message">
                <p>Hi ${name},</p>
                <p>Thank you for contacting DylanBiotech. We have received your message and will get back to you within 24 hours.</p>
            </div>
            <div class="details">
                <p><strong>Your message:</strong></p>
                <p style="margin-top: 10px; font-style: italic;">"${subject}"</p>
            </div>
            <p style="text-align: center;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}" class="button">Visit Our Store</a>
            </p>
        </div>
        <div class="footer">
            <p>DylanBiotech - Your Trusted Biotech Partner</p>
            <p>Email: ${supportEmail}</p>
        </div>
    </div>
</body>
</html>
        `;

        await sendEmail({
            to: email,
            subject: 'Thank You for Contacting DylanBiotech',
            html: confirmationHtml,
            text: `Hi ${name},\n\nThank you for contacting DylanBiotech. We have received your message and will get back to you within 24 hours.\n\nYour message: "${subject}"\n\nBest regards,\nDylanBiotech Team`,
        });

        logger.info(`Contact form submitted by ${email}`);

        res.status(200).json(
            ApiResponse.success('Message sent successfully! We will get back to you soon.', {
                success: true,
            })
        );
    } catch (error) {
        logger.error('Failed to send contact form email:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send message. Please try again later.',
            statusCode: 500,
        });
    }
});

/**
 * @desc    Subscribe to newsletter
 * @route   POST /api/communications/newsletter/subscribe
 * @access  Public
 */
export const subscribeNewsletter = catchAsync(async (req: Request, res: Response) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({
            success: false,
            message: 'Email is required',
            statusCode: 400,
        });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid email address',
            statusCode: 400,
        });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if already subscribed
    const existing = await NewsletterSubscriber.findOne({ email: normalizedEmail });

    if (existing) {
        if (existing.isActive) {
            return res.status(200).json(
                ApiResponse.success('You are already subscribed to our newsletter!', {
                    success: true,
                })
            );
        }

        // Re-subscribe a previously unsubscribed user
        existing.isActive = true;
        existing.subscribedAt = new Date();
        existing.unsubscribedAt = undefined;
        await existing.save();
        logger.info(`Newsletter re-subscription: ${normalizedEmail}`);
    } else {
        // New subscriber
        await NewsletterSubscriber.create({
            email: normalizedEmail,
            source: 'website',
        });
        logger.info(`Newsletter new subscription: ${normalizedEmail}`);
    }

    // Send confirmation email (fire-and-forget)
    const supportEmail = process.env.SUPPORT_EMAIL || process.env.EMAIL_USER;

    if (supportEmail) {
        try {
            await sendEmail({
                to: normalizedEmail,
                subject: 'Welcome to DylanBiotech Newsletter!',
                html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Welcome to DylanBiotech</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; background: #fff; }
        .header { background: #6260FF; color: white; padding: 30px; text-align: center; }
        .content { padding: 40px 30px; }
        .footer { background: #f4f4f4; padding: 20px; text-align: center; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Welcome to DylanBiotech!</h1>
        </div>
        <div class="content">
            <p>Thank you for subscribing to our newsletter!</p>
            <p>You'll be the first to know about:</p>
            <ul>
                <li>New product launches</li>
                <li>Exclusive offers and discounts</li>
                <li>Health and wellness tips</li>
                <li>Industry news and updates</li>
            </ul>
        </div>
        <div class="footer">
            <p>DylanBiotech - Your Trusted Biotech Partner</p>
        </div>
    </div>
</body>
</html>
                `,
            });
        } catch (error) {
            logger.error('Failed to send newsletter confirmation:', error);
        }
    }

    res.status(200).json(
        ApiResponse.success('Successfully subscribed to newsletter!', {
            success: true,
        })
    );
});
