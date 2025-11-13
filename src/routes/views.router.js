import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { productDBManager } from '../dao/productDBManager.js';
import { cartDBManager } from '../dao/cartDBManager.js';

const router = Router();
const ProductService = new productDBManager();
const CartService = new cartDBManager(ProductService);

const isAuthenticated = async (req, res, next) => {
    const token = req.cookies.token;
    
    console.log('🔍 Middleware isAuthenticated');
    console.log('   Token existe:', !!token);
    
    if (!token) {
        console.log('   ❌ Sin token, redirigiendo a /login');
        return res.redirect('/login');
    }
    
    try {
        const jwt = (await import('jsonwebtoken')).default;
        const JWT_SECRET = process.env.JWT_SECRET || 'tu_clave_secreta_super_segura';
        
        const decoded = jwt.verify(token, JWT_SECRET);
        console.log('   ✅ Token válido, usuario ID:', decoded.id);
        
        const User = (await import('../dao/models/user.model.js')).default;
        const user = await User.findById(decoded.id);
        
        if (!user) {
            console.log('   ❌ Usuario no existe en BD');
            res.clearCookie('token', {
                httpOnly: true,
                path: '/',
                sameSite: 'lax'
            });
            return res.redirect('/login');
        }
        
        console.log('   ✅ Usuario verificado:', user.email);
        req.user = user;
        next();
        
    } catch (error) {
        console.log('   ❌ Token inválido:', error.message);
        res.clearCookie('token', {
            httpOnly: true,
            path: '/',
            sameSite: 'lax'
        });
        return res.redirect('/login');
    }
};

router.get('/login', (req, res) => {
    const token = req.cookies.token;
    

    if (token) {
        return res.redirect('/products');
    }
    
    res.render('login', {
        title: 'Login',
        style: 'index.css'
    });
});


router.get('/register', (req, res) => {
    res.render('register', {
        title: 'Registro',
        style: 'index.css'
    });
});

router.get('/logout', (req, res) => {
    console.log('🔴 ========== LOGOUT ==========');
    console.log('Cookie token antes:', req.cookies.token ? 'EXISTE' : 'NO EXISTE');

    res.clearCookie('token');
    res.clearCookie('token', { path: '/' });
    res.clearCookie('token', { httpOnly: true, path: '/' });
    res.clearCookie('token', { httpOnly: true, path: '/', sameSite: 'lax' });
     res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Cerrando sesión...</title>
        </head>
        <body>
            <h2>Cerrando sesión...</h2>
            <script>
                // Eliminar todas las cookies del dominio
                document.cookie.split(";").forEach(function(c) { 
                    document.cookie = c.replace(/^ +/, "")
                        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
                });
                
                console.log('Cookie eliminada desde el cliente');
                
                // Redirigir después de un momento
                setTimeout(() => {
                    window.location.href = '/login';
                }, 500);
            </script>
        </body>
        </html>
    `);
});

router.get('/products', isAuthenticated, async (req, res) => {
    try {
        const products = await ProductService.getAllProducts(req.query);

        res.render(
            'index',
            {
                title: 'Productos',
                style: 'index.css',
                products: JSON.parse(JSON.stringify(products.docs)),
                prevLink: {
                    exist: products.prevLink ? true : false,
                    link: products.prevLink
                },
                nextLink: {
                    exist: products.nextLink ? true : false,
                    link: products.nextLink
                },
                user: req.user
            }
        );
    } catch (error) {
        console.error('❌ Error al obtener productos:', error);
        res.status(500).render('error', { 
            message: 'Error al cargar productos',
            style: 'index.css'
        });
    }
});

router.get('/realtimeproducts', isAuthenticated, async (req, res) => {
    try {
        const products = await ProductService.getAllProducts(req.query);
        res.render(
            'realTimeProducts',
            {
                title: 'Productos en Tiempo Real',
                style: 'index.css',
                products: JSON.parse(JSON.stringify(products.docs)),
                user: req.user
            }
        );
    } catch (error) {
        console.error('❌ Error al obtener productos:', error);
        res.status(500).render('error', { 
            message: 'Error al cargar productos',
            style: 'index.css'
        });
    }
});

router.get('/cart/:cid', isAuthenticated, async (req, res) => {
    try {
        const response = await CartService.getProductsFromCartByID(req.params.cid);

        res.render(
            'cart',
            {
                title: 'Carrito',
                style: 'index.css',
                products: JSON.parse(JSON.stringify(response.products)),
                user: req.user
            }
        );
    } catch (error) {
        console.error('❌ Error al obtener carrito:', error.message);
        
        if (error.message.includes('no existe')) {
            res.clearCookie('token', {
                httpOnly: true,
                path: '/',
                sameSite: 'lax'
            });
        }
        
        res.status(404).render(
            'notFound',
            {
                title: 'Carrito No Encontrado',
                style: 'index.css',
                message: 'El carrito no existe. Por favor inicia sesión nuevamente.'
            }
        );
    }
});

export default router;