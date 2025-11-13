// src/services/email.service.js
import nodemailer from 'nodemailer';

class EmailService {
    constructor() {
        // Solo inicializar si las credenciales están disponibles
        if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
            try {
                this.transporter = nodemailer.createTransporter({
                    service: 'gmail',
                    auth: {
                        user: process.env.GMAIL_USER,
                        pass: process.env.GMAIL_PASS
                    }
                });
                console.log(' Email service inicializado');
            } catch (error) {
                console.error(' Error inicializando email service:', error);
                this.transporter = null;
            }
        } 
    }

    async sendPasswordResetEmail(email, resetToken) {
        if (!this.transporter) {
            throw new Error('Email service no está configurado correctamente');
        }

        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
        
        const mailOptions = {
            from: process.env.GMAIL_USER,
            to: email,
            subject: 'Recuperación de Contraseña - E-commerce',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .button { 
                            display: inline-block; 
                            padding: 12px 24px; 
                            background-color: #007bff; 
                            color: white !important; 
                            text-decoration: none; 
                            border-radius: 4px;
                            margin: 20px 0;
                        }
                        .warning { color: #856404; background-color: #fff3cd; padding: 10px; border-radius: 4px; margin: 15px 0; }
                        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h2>Recuperación de Contraseña</h2>
                        <p>Hola,</p>
                        <p>Recibimos una solicitud para restablecer tu contraseña.</p>
                        
                        <a href="${resetUrl}" class="button">Restablecer Contraseña</a>
                        
                        <div class="warning">
                            <strong>⚠️ Importante:</strong> Este enlace expirará en 1 hora.
                        </div>
                        
                        <p>Si el botón no funciona, copia este enlace:</p>
                        <p style="word-break: break-all;">${resetUrl}</p>
                        
                        <div class="footer">
                            <p>© ${new Date().getFullYear()} E-commerce.</p>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        try {
            await this.transporter.sendMail(mailOptions);
            console.log(' Email de recuperación enviado a:', email);
            return { success: true };
        } catch (error) {
            console.error('Error enviando email:');
            throw new Error('Error al enviar el correo de recuperación');
        }
    }

    async sendPurchaseConfirmation(email, ticket) {
        if (!this.transporter) {
            console.warn('Email service no configurado');
            return;
        }

        const mailOptions = {
            from: process.env.GMAIL_USER,
            to: email,
            subject: `Confirmación de Compra - Ticket ${ticket.code}`,
            html: `
                <!DOCTYPE html>
                <html>
                <body>
                    <h2>¡Compra Realizada con Éxito!</h2>
                    <p>Ticket: ${ticket.code}</p>
                    <p>Total: $${ticket.amount.toFixed(2)}</p>
                </body>
                </html>
            `
        };

        try {
            await this.transporter.sendMail(mailOptions);
            console.log('Email de confirmación enviado a:', email);
        } catch (error) {
            console.error(' Error enviando email:', error);
        }
    }
}

// Exportar la clase, no una instancia
export default EmailService;
