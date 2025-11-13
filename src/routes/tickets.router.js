import { Router } from 'express';
import passport from 'passport';
import ticketService from '../services/ticket.service.js';
import { authorize } from '../middlewares/authorization.middleware.js';

const router = Router();

router.get('/my-tickets',
    passport.authenticate('current', { session: false }),
    async (req, res) => {
        try {
            const { page = 1, limit = 10 } = req.query;
            const result = await ticketService.getUserTickets(req.user.email, {
                page: parseInt(page),
                limit: parseInt(limit)
            });

            res.json({
                status: 'success',
                payload: result
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }
);


router.get('/:code',
    passport.authenticate('current', { session: false }),
    async (req, res) => {
        try {
            const ticket = await ticketService.getTicketByCode(req.params.code);

           
            if (req.user.role !== 'admin' && ticket.purchaser !== req.user.email) {
                return res.status(403).json({
                    status: 'error',
                    message: 'No tienes permiso para ver este ticket'
                });
            }

            res.json({
                status: 'success',
                payload: ticket
            });
        } catch (error) {
            res.status(404).json({
                status: 'error',
                message: error.message
            });
        }
    }
);

router.get('/',
    passport.authenticate('current', { session: false }),
    authorize('admin'),
    async (req, res) => {
        try {
            const { page = 1, limit = 10 } = req.query;
            const result = await ticketService.getAllTickets({
                page: parseInt(page),
                limit: parseInt(limit)
            });

            res.json({
                status: 'success',
                payload: result
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }
);

export default router;