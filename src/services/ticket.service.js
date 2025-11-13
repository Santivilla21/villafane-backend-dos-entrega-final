// src/services/ticket.service.js
import ticketRepository from '../repositories/ticket.repository.js';
import productRepository from '../repositories/product.repository.js';
import Cart from '../dao/models/cartModel.js';
import EmailService from './email.service.js';

// Declarar UNA SOLA VEZ al inicio
const emailService = new EmailService();

class TicketService {
    async processPurchase(cartId, userEmail) {
        try {
            const cart = await Cart.findById(cartId).populate('products.product');
            
            if (!cart || cart.products.length === 0) {
                throw new Error('El carrito está vacío');
            }

            const purchasedProducts = [];
            const failedProducts = [];
            let totalAmount = 0;

            for (const item of cart.products) {
                const product = item.product;
                const quantity = item.quantity;

                const stockCheck = await productRepository.checkStock(product._id, quantity);

                if (stockCheck.available) {
                    try {
                        await productRepository.updateStock(product._id, quantity);
                        
                        const subtotal = product.price * quantity;
                        totalAmount += subtotal;

                        purchasedProducts.push({
                            product: product._id,
                            quantity: quantity,
                            price: product.price,
                            title: product.title
                        });
                    } catch (error) {
                        failedProducts.push({
                            product: product._id,
                            quantity: quantity,
                            reason: error.message
                        });
                    }
                } else {
                    failedProducts.push({
                        product: product._id,
                        quantity: quantity,
                        reason: stockCheck.reason
                    });
                }
            }

            if (purchasedProducts.length === 0) {
                throw new Error('No se pudo procesar ningún producto');
            }

            const ticketData = {
                purchaser: userEmail,
                amount: totalAmount,
                products: purchasedProducts,
                status: failedProducts.length > 0 ? 'partial' : 'completed',
                failed_products: failedProducts
            };

            const ticket = await ticketRepository.create(ticketData);

            cart.products = cart.products.filter(item => {
                return !purchasedProducts.some(p => 
                    p.product.toString() === item.product._id.toString()
                );
            });
            await cart.save();

            // Usar emailService (ya declarado arriba)
            try {
                await emailService.sendPurchaseConfirmation(userEmail, {
                    code: ticket.code,
                    purchase_datetime: ticket.purchase_datetime,
                    amount: ticket.amount,
                    products: ticket.products,
                    status: ticket.status,
                    failed_products: ticket.failed_products
                });
            } catch (emailError) {
                console.error('Error enviando email:', emailError);
            }

            return ticketRepository.createPurchaseResponse(
                {
                    code: ticket.code,
                    purchase_datetime: ticket.purchase_datetime,
                    amount: ticket.amount,
                    products: ticket.products,
                    status: ticket.status
                },
                failedProducts
            );

        } catch (error) {
            console.error('Error procesando compra:', error);
            throw new Error(`Error al procesar la compra: ${error.message}`);
        }
    }

    async getTicketByCode(code) {
        const ticket = await ticketRepository.findByCode(code);
        if (!ticket) {
            throw new Error('Ticket no encontrado');
        }
        return ticket;
    }

    async getUserTickets(email, options = {}) {
        return await ticketRepository.findByPurchaser(email, options);
    }

    async getAllTickets(options = {}) {
        return await ticketRepository.findAll(options);
    }

    async getTicketById(ticketId) {
        const ticket = await ticketRepository.findById(ticketId);
        if (!ticket) {
            throw new Error('Ticket no encontrado');
        }
        return ticket;
    }

    async cancelTicket(ticketId, userId, userRole) {
        const ticket = await ticketRepository.findById(ticketId);
        
        if (!ticket) {
            throw new Error('Ticket no encontrado');
        }

        if (userRole !== 'admin' && ticket.purchaser !== userId) {
            throw new Error('No tienes permiso para cancelar este ticket');
        }

        if (ticket.status === 'cancelled') {
            throw new Error('El ticket ya está cancelado');
        }

        return await ticketRepository.updateStatus(ticketId, 'cancelled');
    }
}

export default new TicketService();