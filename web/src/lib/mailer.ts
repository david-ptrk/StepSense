import nodemailer from "nodemailer";

export async function sendResetCode(to: string, code: string) {
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD;
    if (!user || !pass) throw new Error('Email is not configured');
    
    const transportor = nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass },
    });
    
    await transportor.sendMail({
        from: `StepSense <${user}>`,
        to,
        subject: 'Your StepSense password reset code',
        text: `Your StepSense code is ${code}. It expires in 10 minutes. If you didn't ask for this, you can ignore this email.`,
    })
}
