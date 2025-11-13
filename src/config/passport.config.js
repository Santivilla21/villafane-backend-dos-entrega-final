import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import bcrypt from 'bcrypt';
import User from '../dao/models/user.model.js';
import Cart from '../dao/models/cartModel.js';

const JWT_SECRET = process.env.JWT_SECRET || 'tu_clave_secreta_super_segura';
const BCRYPT_SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;


passport.use('register', new LocalStrategy(
    {
        usernameField: 'email',
        passwordField: 'password',
        passReqToCallback: true
    },
    async (req, email, password, done) => {
        try {
            const { first_name, last_name, age } = req.body;


            if (!first_name || !last_name || !age) {
                return done(null, false, { message: 'Todos los campos son requeridos' });
            }


            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return done(null, false, { message: 'El email ya está registrado' });
            }

            const hashedPassword = bcrypt.hashSync(password, BCRYPT_SALT_ROUNDS);


            const newCart = await Cart.create({ products: [] });
            console.log('🛒 Carrito creado:', newCart._id);


            const newUser = await User.create({
                first_name,
                last_name,
                email,
                age,
                password: hashedPassword,
                role: 'user',
                cart: newCart._id
            });

            console.log('✅ Usuario creado con carrito:', newUser._id);

            return done(null, newUser);
        } catch (error) {
            console.error('❌ Error en registro:', error);
            return done(error);
        }
    }
));

passport.use('login', new LocalStrategy(
    {
        usernameField: 'email',
        passwordField: 'password'
    },
    async (email, password, done) => {
        try {

            const user = await User.findOne({ email });
            if (!user) {
                return done(null, false, { message: 'Credenciales inválidas' });
            }

            const isValidPassword = bcrypt.compareSync(password, user.password);
            if (!isValidPassword) {
                return done(null, false, { message: 'Credenciales inválidas' });
            }

            return done(null, user);
        } catch (error) {
            return done(error);
        }
    }
));

const cookieExtractor = (req) => {
    let token = null;
    if (req && req.cookies) {
        token = req.cookies['token'];
    }
    return token;
};


const jwtOptions = {
    jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]),
    secretOrKey: JWT_SECRET
};

passport.use('current', new JwtStrategy(jwtOptions, async (jwt_payload, done) => {
    try {
        const user = await User.findById(jwt_payload.id)
            .select('-password')
            .populate('cart');

        if (user) {
            return done(null, user);
        }
        return done(null, false, { message: 'Token inválido o usuario no encontrado' });
    } catch (error) {
        return done(error, false);
    }
}));
passport.use('current', new JwtStrategy(jwtOptions, async (jwt_payload, done) => {
    try {
        const user = await User.findById(jwt_payload.id)
            .select('-password')
            .populate('cart');
        
        if (!user) {
            console.log('⚠️ Usuario del token no existe en la BD');
            return done(null, false, { message: 'Usuario no encontrado. Por favor inicia sesión nuevamente' });
        }

        // Verificar si el usuario tiene carrito válido
        if (!user.cart) {
            console.log('⚠️ Usuario sin carrito, creando uno...');
            const { Cart } = await import('../dao/models/cartModel.js');
            const newCart = await Cart.create({ products: [] });
            user.cart = newCart._id;
            await user.save();
        }
        
        return done(null, user);
    } catch (error) {
        console.error('❌ Error en JWT strategy:', error);
        return done(error, false);
    }
}));
export default passport;