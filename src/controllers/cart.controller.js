import Cart from '../dao/models/cartModel.js';
import ticketService from '../services/ticket.service.js';

class CartController {

    async getCart(req, res) {
        try {
            const { cid } = req.params;
            const cart = await Cart.findById(cid).populate('products.product');

            if (!cart) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Carrito no encontrado'
                });
            }

            res.json({
                status: 'success',
                payload: cart
            });
        } catch (error) {
            console.error('Error en getCart:', error);
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }


    async addProductToCart(req, res) {
        try {
            const { cid, pid } = req.params;
            const { quantity = 1 } = req.body;

            const cart = await Cart.findById(cid);

            if (!cart) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Carrito no encontrado'
                });
            }

            const existingProduct = cart.products.find(
                item => item.product.toString() === pid
            );

            if (existingProduct) {
                existingProduct.quantity += quantity;
            } else {
                cart.products.push({ product: pid, quantity });
            }

            await cart.save();

            const updatedCart = await Cart.findById(cid).populate('products.product');

            res.json({
                status: 'success',
                message: 'Producto agregado al carrito',
                payload: updatedCart
            });
        } catch (error) {
            console.error('Error en addProductToCart:', error);
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }


    async removeProductFromCart(req, res) {
        try {
            const { cid, pid } = req.params;

            const cart = await Cart.findById(cid);

            if (!cart) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Carrito no encontrado'
                });
            }

            cart.products = cart.products.filter(
                item => item.product.toString() !== pid
            );

            await cart.save();

            const updatedCart = await Cart.findById(cid).populate('products.product');

            res.json({
                status: 'success',
                message: 'Producto eliminado del carrito',
                payload: updatedCart
            });
        } catch (error) {
            console.error('Error en removeProductFromCart:', error);
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }

 
    async purchase(req, res) {
        try {
            const { cid } = req.params;
            const userEmail = req.user.email;

            const result = await ticketService.processPurchase(cid, userEmail);

            res.json({
                status: 'success',
                message: 'Compra procesada',
                payload: result
            });
        } catch (error) {
            console.error('Error en purchase:', error);
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }

   
    async clearCart(req, res) {
        try {
            const { cid } = req.params;

            const cart = await Cart.findById(cid);

            if (!cart) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Carrito no encontrado'
                });
            }

            cart.products = [];
            await cart.save();

            res.json({
                status: 'success',
                message: 'Carrito vaciado',
                payload: cart
            });
        } catch (error) {
            console.error('Error en clearCart:', error);
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }
}

export default new CartController();
