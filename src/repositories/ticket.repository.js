import ticketDAO from '../dao/ticket.dao.js';
import { TicketDTO, PurchaseResponseDTO } from '../dto/ticket.dto.js';

class TicketRepository {
    async create(ticketData) {
        const ticket = await ticketDAO.create(ticketData);
        return new TicketDTO(ticket);
    }

    async findById(ticketId) {
        const ticket = await ticketDAO.findById(ticketId);
        return ticket ? new TicketDTO(ticket) : null;
    }

    async findByCode(code) {
        const ticket = await ticketDAO.findByCode(code);
        return ticket ? new TicketDTO(ticket) : null;
    }

    async findByPurchaser(email, options) {
        const result = await ticketDAO.findByPurchaser(email, options);
        return {
            ...result,
            tickets: result.tickets.map(t => new TicketDTO(t))
        };
    }

    async findAll(options) {
        const result = await ticketDAO.findAll(options);
        return {
            ...result,
            tickets: result.tickets.map(t => new TicketDTO(t))
        };
    }

    async updateStatus(ticketId, status) {
        const ticket = await ticketDAO.updateStatus(ticketId, status);
        return ticket ? new TicketDTO(ticket) : null;
    }

    createPurchaseResponse(ticket, failedProducts) {
        return new PurchaseResponseDTO(ticket, failedProducts);
    }
}

export default new TicketRepository();