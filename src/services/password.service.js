// src/services/password.service.js
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import userRepository from '../repositories/user.repository.js';
import EmailService from './email.service.js';

// Crear instancia aquí
const emailService = new EmailService();

class PasswordService {
    async requestPasswordReset(email) {
        try {
            const user = await userRepository.findByEmail(email);
            
            if (!user) {
                return {
                    success: true,
                    message: 'Si el email existe, recibirás un correo de recuperación'
                };
            }

            const resetToken = crypto.randomBytes(32).toString('hex');
            const expiryTime = new Date(Date.now() + parseInt(process.env.RESET_TOKEN_EXPIRY || 3600000));

            await userRepository.setResetToken(email, resetToken, expiryTime);

            await emailService.sendPasswordResetEmail(email, resetToken);

            console.log(` Token de recuperación generado para: ${email}`);

            return {
                success: true,
                message: 'Se ha enviado un correo con instrucciones'
            };

        } catch (error) {
            console.error('Error en requestPasswordReset:', error);
            throw new Error('Error al procesar la solicitud');
        }
    }

    async verifyResetToken(token) {
        try {
            const user = await userRepository.findByResetToken(token);
            
            if (!user) {
                return {
                    valid: false,
                    message: 'El enlace es inválido o ha expirado'
                };
            }

            return {
                valid: true,
                email: user.email,
                userId: user._id
            };

        } catch (error) {
            return {
                valid: false,
                message: 'Error al verificar el token'
            };
        }
    }

    async resetPassword(token, newPassword) {
        try {
            const user = await userRepository.findByResetToken(token);
            
            if (!user) {
                throw new Error('El enlace es inválido o ha expirado');
            }

            const isSamePassword = bcrypt.compareSync(newPassword, user.password);
            
            if (isSamePassword) {
                throw new Error('No puedes usar la misma contraseña anterior');
            }

            const hashedPassword = bcrypt.hashSync(newPassword, 10);

            await userRepository.update(user._id, { password: hashedPassword });
            await userRepository.clearResetToken(user._id);

            console.log(` Contraseña actualizada para: ${user.email}`);

            return {
                success: true,
                message: 'Contraseña restablecida exitosamente'
            };

        } catch (error) {
            throw error;
        }
    }

    async changePassword(userId, currentPassword, newPassword) {
        try {
            const user = await userRepository.findById(userId);
            
            if (!user) {
                throw new Error('Usuario no encontrado');
            }

            const isValidPassword = bcrypt.compareSync(currentPassword, user.password);
            
            if (!isValidPassword) {
                throw new Error('La contraseña actual es incorrecta');
            }

            const isSamePassword = bcrypt.compareSync(newPassword, user.password);
            
            if (isSamePassword) {
                throw new Error('La nueva contraseña debe ser diferente');
            }

            const hashedPassword = bcrypt.hashSync(newPassword, 10);
            await userRepository.update(userId, { password: hashedPassword });

            return {
                success: true,
                message: 'Contraseña cambiada exitosamente'
            };

        } catch (error) {
            throw error;
        }
    }
}

export default new PasswordService();