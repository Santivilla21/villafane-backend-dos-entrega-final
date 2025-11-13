import { Router } from 'express';
import passport from 'passport';
import productController from '../controllers/product.controller.js';
import { authorize, isProductOwner } from '../middlewares/authorization.middleware.js';

const router = Router();

router.get('/', productController.getAllProducts);
router.get('/:pid', productController.getProductById);

router.post('/',
    passport.authenticate('current', { session: false }),
    authorize('admin', 'premium'),
    productController.createProduct
);

router.put('/:pid',
    passport.authenticate('current', { session: false }),
    authorize('admin', 'premium'),
    isProductOwner,
    productController.updateProduct
);


router.delete('/:pid',
    passport.authenticate('current', { session: false }),
    authorize('admin', 'premium'),
    isProductOwner,
    productController.deleteProduct
);

export default router;