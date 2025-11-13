export const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                status: 'error',
                message: 'No autenticado'
            });
        }

        const userRole = req.user.role;

        if (!allowedRoles.includes(userRole)) {
            return res.status(403).json({
                status: 'error',
                message: 'No tienes permisos para realizar esta acción',
                required_roles: allowedRoles,
                your_role: userRole
            });
        }

        next();
    };
};


export const isAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            status: 'error',
            message: 'No autenticado'
        });
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({
            status: 'error',
            message: 'Solo administradores pueden realizar esta acción'
        });
    }

    next();
};


export const isUser = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            status: 'error',
            message: 'No autenticado'
        });
    }

    if (req.user.role === 'admin') {
        return res.status(403).json({
            status: 'error',
            message: 'Los administradores no pueden realizar compras'
        });
    }

    next();
};


export const isProductOwner = async (req, res, next) => {
    try {
        const productId = req.params.pid;
   
        if (user.role === 'admin') {
            return next();
        }

        if (user.role === 'premium') {
            const Product = (await import('../dao/models/productModel.js')).default;
            const product = await Product.findById(productId);

            if (!product) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Producto no encontrado'
                });
            }

            if (product.owner && product.owner.toString() !== user._id.toString()) {
                return res.status(403).json({
                    status: 'error',
                    message: 'No puedes modificar productos que no te pertenecen'
                });
            }

            return next();
        }

        return res.status(403).json({
            status: 'error',
            message: 'No tienes permisos para modificar productos'
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


export const canPurchase = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            status: 'error',
            message: 'No autenticado'
        });
    }

    if (req.user.role === 'admin') {
        return res.status(403).json({
            status: 'error',
            message: 'Los administradores no pueden realizar compras'
        });
    }

    next();
};


export const isCartOwner = (req, res, next) => {
    const cartId = req.params.cid;
    const userCartId = req.user.cart;

    if (!userCartId) {
        return res.status(400).json({
            status: 'error',
            message: 'El usuario no tiene un carrito asignado'
        });
    }

    if (cartId !== userCartId.toString()) {
        return res.status(403).json({
            status: 'error',
            message: 'No puedes acceder a un carrito que no te pertenece'
        });
    }

    next();
};


export const canModifyCart = [canPurchase, isCartOwner];