import userRepository from '../repositories/user.repository.js';
import passwordService from '../services/password.service.js';
import { CurrentUserDTO, UserResponseDTO } from '../dto/user.dto.js';

class SessionController {
    
    async getCurrentUser(req, res) {
        try {
           
            const userDTO = await userRepository.getCurrentUser(req.user._id);
            
            if (!userDTO) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Usuario no encontrado'
                });
            }

            await userRepository.updateLastConnection(req.user._id);

            res.json({
                status: 'success',
                user: userDTO
            });
        } catch (error) {
            console.error('Error en getCurrentUser:', error);
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }

    logout(req, res) {
        res.clearCookie('token', {
            httpOnly: true,
            path: '/',
            sameSite: 'lax'
        });

        res.json({
            status: 'success',
            message: 'Logout exitoso'
        });
    }

    async requestPasswordReset(req, res) {
        try {
            const { email } = req.body;

            if (!email) {
                return res.status(400).json({
                    status: 'error',
                    message: 'El email es requerido'
                });
            }

            const result = await passwordService.requestPasswordReset(email);

            res.json({
                status: 'success',
                message: result.message
            });
        } catch (error) {
            console.error('Error en requestPasswordReset:', error);
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }

    async verifyResetToken(req, res) {
        try {
            const { token } = req.params;

            const result = await passwordService.verifyResetToken(token);

            if (!result.valid) {
                return res.status(400).json({
                    status: 'error',
                    message: result.message
                });
            }

            res.json({
                status: 'success',
                message: 'Token válido',
                email: result.email
            });
        } catch (error) {
            console.error('Error en verifyResetToken:', error);
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }

    async resetPassword(req, res) {
        try {
            const { token, password } = req.body;

            if (!token || !password) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Token y contraseña son requeridos'
                });
            }

            if (password.length < 6) {
                return res.status(400).json({
                    status: 'error',
                    message: 'La contraseña debe tener al menos 6 caracteres'
                });
            }

            const result = await passwordService.resetPassword(token, password);

            res.json({
                status: 'success',
                message: result.message
            });
        } catch (error) {
            console.error('Error en resetPassword:', error);
            res.status(400).json({
                status: 'error',
                message: error.message
            });
        }
    }

    async changePassword(req, res) {
        try {
            const { currentPassword, newPassword } = req.body;

            if (!currentPassword || !newPassword) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Contraseña actual y nueva contraseña son requeridas'
                });
            }

            if (newPassword.length < 6) {
                return res.status(400).json({
                    status: 'error',
                    message: 'La nueva contraseña debe tener al menos 6 caracteres'
                });
            }

            const result = await passwordService.changePassword(
                req.user._id,
                currentPassword,
                newPassword
            );

            res.json({
                status: 'success',
                message: result.message
            });
        } catch (error) {
            console.error('Error en changePassword:', error);
            res.status(400).json({
                status: 'error',
                message: error.message
            });
        }
    }
}

export default new SessionController();