import { Router } from 'express';
import jwt from 'jsonwebtoken'; 
import passport from 'passport';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'tu_clave_secreta_super_segura';

router.post('/register', 
    passport.authenticate('register', { session: false, failWithError: true }),
    (req, res) => {
        res.status(201).json({
            status: 'success',
            message: 'Usuario registrado exitosamente',
            userId: req.user._id
        });
    },
    (err, req, res, next) => {
        res.status(400).json({
            status: 'error',
            message: err.message || 'Error al registrar usuario'
        });
    }
);

router.post('/login',
    passport.authenticate('login', { session: false, failWithError: true }),
    (req, res) => {
        
        const token = jwt.sign(
            { 
                id: req.user._id,
                email: req.user.email,
                role: req.user.role 
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

      
        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000,
            path: '/',
            sameSite: 'lax'
        });

        res.json({
            status: 'success',
            message: 'Login exitoso',
            user: {
                id: req.user._id,
                first_name: req.user.first_name,
                last_name: req.user.last_name,
                email: req.user.email,
                role: req.user.role
            }
        });
    },
    (err, req, res, next) => {
        res.status(401).json({
            status: 'error',
            message: err.message || 'Credenciales inválidas'
        });
    }
);

router.get('/current', 
    passport.authenticate('current', { session: false }),
    (req, res) => {
        res.json({
            status: 'success',
            user: {
                id: req.user._id,
                first_name: req.user.first_name,
                last_name: req.user.last_name,
                email: req.user.email,
                age: req.user.age,
                role: req.user.role,
                cart: req.user.cart
            }
        });
    }
);

router.post('/logout', (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        path: '/',
        sameSite: 'lax'
    });
    
    res.json({
        status: 'success',
        message: 'Logout exitoso'
    });
});

export default router;