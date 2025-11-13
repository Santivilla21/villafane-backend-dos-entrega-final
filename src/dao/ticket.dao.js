// src/dao/ticket.dao.js
import Ticket from './models/ticket.model.js';

class TicketDAO {
    async create(ticketData) {
        try {
            const ticket = await Ticket.create(ticketData);
            return ticket;
        } catch (error) {
            throw new Error(`Error creating ticket: ${error.message}`);
        }
    }

    async findById(ticketId) {
        try {
            const ticket = await Ticket.findById(ticketId)
                .populate('products.product');
            return ticket;
        } catch (error) {
            throw new Error(`Error finding ticket: ${error.message}`);
        }
    }

    async findByCode(code) {
        try {
            const ticket = await Ticket.findOne({ code })
                .populate('products.product');
            return ticket;
        } catch (error) {
            throw new Error(`Error finding ticket by code: ${error.message}`);
        }
    }

    async findByPurchaser(email, options = {}) {
        try {
            const {
                page = 1,
                limit = 10,
                sort = { purchase_datetime: -1 }
            } = options;

            const tickets = await Ticket.find({ purchaser: email })
                .sort(sort)
                .limit(limit)
                .skip((page - 1) * limit)
                .populate('products.product');

            const total = await Ticket.countDocuments({ purchaser: email });

            return {
                tickets,
                total,
                page,
                totalPages: Math.ceil(total / limit)
            };
        } catch (error) {
            throw new Error(`Error finding tickets by purchaser: ${error.message}`);
        }
    }

    async findAll(options = {}) {
        try {
            const {
                page = 1,
                limit = 10,
                sort = { purchase_datetime: -1 }
            } = options;

            const tickets = await Ticket.find()
                .sort(sort)
                .limit(limit)
                .skip((page - 1) * limit)
                .populate('products.product');

            const total = await Ticket.countDocuments();

            return {
                tickets,
                total,
                page,
                totalPages: Math.ceil(total / limit)
            };
        } catch (error) {
            throw new Error(`Error finding all tickets: ${error.message}`);
        }
    }

    async updateStatus(ticketId, status) {
        try {
            const ticket = await Ticket.findByIdAndUpdate(
                ticketId,
                { status },
                { new: true }
            );
            return ticket;
        } catch (error) {
            throw new Error(`Error updating ticket status: ${error.message}`);
        }
    }
}

export default new TicketDAO();