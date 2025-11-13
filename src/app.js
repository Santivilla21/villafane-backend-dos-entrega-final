//app.js
import 'dotenv/config';
import express from 'express';
import handlebars from 'express-handlebars';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import passport from './config/passport.config.js';

// Routers
import productRouter from './routes/products.router.js';
import cartRouter from './routes/carts.router.js';
import viewsRouter from './routes/views.router.js';
import sessionsRouter from './routes/sessions.router.js';
import ticketsRouter from './routes/tickets.router.js';

// Utils
import __dirname from './utils/constants.util.js';
import websocket from './websocket.js';

const app = express();

//MONGODB
const uri = process.env.MONGODB_URI;

try {
    await mongoose.connect(uri);
    console.log('MongoDB conectado ');
    console.log('Base de datos:', mongoose.connection.name);
   
} catch (error) {
    console.error('Error conectando a MongoDB:', error);
    process.exit(1);
}
mongoose.connection.on('error', err => {
    console.error('Error de MongoDB:', err);
});


//HANDLEBARS
app.engine('handlebars', handlebars.engine());
app.set('views', __dirname + '/../views');
app.set('view engine', 'handlebars');


// MIDDLEWARES 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(cookieParser());

// Inicializar Passport
app.use(passport.initialize());

// Rutas
app.use('/api/products', productRouter);
app.use('/api/carts', cartRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/tickets', ticketsRouter);
app.use('/', viewsRouter);

//SERVIDOR
const PORT = process.env.PORT || 8080;
const httpServer = app.listen(PORT, () => {
    console.log(`   Servidor iniciado en puerto ${PORT}`);  
});

// WEBSOCKETS 
const io = new Server(httpServer);
websocket(io);

export default app;