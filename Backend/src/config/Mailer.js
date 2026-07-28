import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config({ quiet: true });

// Create transporter using configured env variables
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER || null,
        pass: process.env.SMTP_PASS || null
    }
});

export const sendVerificationEmail = async (email, code) => {
    // Fallback: If no SMTP credentials are configured, log to console and run via Ethereal test server
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.log(`\n======================================================`);
        console.log(`[SMTP Mailer Mimic]: No SMTP credentials configured.`);
        console.log(`Send verification email to: ${email}`);
        console.log(`Code: ${code}`);
        console.log(`======================================================\n`);

        try {
            const testAccount = await nodemailer.createTestAccount();
            const etherealTransporter = nodemailer.createTransport({
                host: 'smtp.ethereal.email',
                port: 587,
                secure: false,
                auth: {
                    user: testAccount.user,
                    pass: testAccount.pass
                }
            });
            const info = await etherealTransporter.sendMail({
                from: '"QuoteVerse" <noreply@quoteverse.io>',
                to: email,
                subject: 'Verify your QuoteVerse Account',
                text: `Welcome to QuoteVerse! Your account verification code is: ${code}`,
                html: `
                    <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                        <h2 style="color: #6366f1;">Verify your QuoteVerse Account</h2>
                        <p>Welcome to QuoteVerse! Use the verification code below to verify your email address:</p>
                        <div style="font-size: 24px; font-weight: bold; background-color: #f3f4f6; padding: 12px; border-radius: 6px; text-align: center; letter-spacing: 4px; color: #1e1b4b; margin: 20px 0;">
                            ${code}
                        </div>
                        <p>This code will expire in 24 hours.</p>
                    </div>
                `
            });
            console.log(`[Ethereal Mailer Preview URL]: ${nodemailer.getTestMessageUrl(info)}`);
            return info;
        } catch (etherealError) {
            console.error('[Ethereal Mailer Error]:', etherealError);
            return null;
        }
    }

    try {
        const info = await transporter.sendMail({
            from: `"QuoteVerse" <${process.env.SMTP_USER}>`,
            to: email,
            subject: 'Verify your QuoteVerse Account',
            text: `Welcome to QuoteVerse! Your account verification code is: ${code}`,
            html: `
                <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                    <h2 style="color: #6366f1;">Verify your QuoteVerse Account</h2>
                    <p>Welcome to QuoteVerse! Use the verification code below to verify your email address:</p>
                    <div style="font-size: 24px; font-weight: bold; background-color: #f3f4f6; padding: 12px; border-radius: 6px; text-align: center; letter-spacing: 4px; color: #1e1b4b; margin: 20px 0;">
                        ${code}
                    </div>
                    <p>This code will expire in 24 hours.</p>
                </div>
            `
        });
        return info;
    } catch (error) {
        console.error('[SMTP Mailer Error]:', error);
        throw error;
    }
};
