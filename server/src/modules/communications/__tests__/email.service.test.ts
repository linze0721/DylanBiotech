import { describe, it, expect, vi, beforeEach } from 'vitest';
import nodemailer from 'nodemailer';
import { sendEmail } from '../services/email.service';

// Mock Nodemailer with hoisted factory
const { sendMailMock, createTransportMock } = vi.hoisted(() => {
    const sendMail = vi.fn();
    const createTransport = vi.fn().mockReturnValue({
        sendMail: sendMail
    });
    return { sendMailMock: sendMail, createTransportMock: createTransport };
});

vi.mock('nodemailer', () => {
    return {
        default: {
            createTransport: createTransportMock
        }
    };
});

describe('Email Service', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Reset default behavior
        createTransportMock.mockReturnValue({
            sendMail: sendMailMock
        });
        sendMailMock.mockResolvedValue({ messageId: 'test-id' });
    });

    it('should send an email successfully', async () => {
        const mailOptions = {
            to: 'test@example.com',
            subject: 'Test Subject',
            html: '<p>Test Body</p>',
            text: 'Test Body'
        };

        await sendEmail(mailOptions);

        expect(sendMailMock).toHaveBeenCalledWith(expect.objectContaining({
            to: 'test@example.com',
            subject: 'Test Subject',
            html: '<p>Test Body</p>'
        }));
    });

    it('should throw error if sending fails', async () => {
        sendMailMock.mockRejectedValue(new Error('SMTP Error'));

        const mailOptions = {
            to: 'test@example.com',
            subject: 'Test Subject',
            html: '<p>Test Body</p>'
        };

        await expect(sendEmail(mailOptions)).rejects.toThrow('SMTP Error');
    });
});
