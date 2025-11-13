import { Router } from 'express';
import passport from 'passport';
import cartController from '../controllers/cart.controller.js';
import { canPurchase, isCartOwner } from '../middlewares/authorization.middleware.js';

const router = Router();

router.get('/:cid',
    passport.authenticate('current', { session: false }),
    isCartOwner,
    cartController.getCart
);


router.post('/:cid/product/:pid',
    passport.authenticate('current', { session: false }),
    canPurchase,
    isCartOwner,
    cartController.addProductToCart
);


router.delete('/:cid/product/:pid',
    passport.authenticate('current', { session: false }),
    isCartOwner,
    cartController.removeProductFromCart
);

router.post('/:cid/purchase',
    passport.authenticate('current', { session: false }),
    canPurchase,
    isCartOwner,
    cartController.purchase
);

router.delete('/:cid',
    passport.authenticate('current', { session: false }),
    isCartOwner,
    cartController.clearCart
);

export default router;