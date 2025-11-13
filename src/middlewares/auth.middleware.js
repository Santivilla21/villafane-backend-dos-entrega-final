import passport from 'passport';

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