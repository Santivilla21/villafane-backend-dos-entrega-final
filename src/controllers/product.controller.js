import productRepository from '../repositories/product.repository.js';

class ProductController {
    
    async getAllProducts(req, res) {
        try {
            const { page = 1, limit = 10, sort, category, available } = req.query;

            const filters = {};
            if (category) filters.category = category;
            if (available === 'true') filters.stock = { $gt: 0 };

            const sortOptions = {};
            if (sort === 'asc') sortOptions.price = 1;
            if (sort === 'desc') sortOptions.price = -1;

            const result = await productRepository.findAll(filters, {
                page: parseInt(page),
                limit: parseInt(limit),
                sort: sortOptions
            });

            res.json({
                status: 'success',
                payload: result.products,
                totalPages: result.totalPages,
                prevPage: result.page > 1 ? result.page - 1 : null,
                nextPage: result.page < result.totalPages ? result.page + 1 : null,
                page: result.page,
                hasPrevPage: result.page > 1,
                hasNextPage: result.page < result.totalPages
            });
        } catch (error) {
            console.error('Error en getAllProducts:', error);
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }

    async getProductById(req, res) {
        try {
            const { pid } = req.params;
            const product = await productRepository.findById(pid);

            if (!product) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Producto no encontrado'
                });
            }

            res.json({
                status: 'success',
                payload: product
            });
        } catch (error) {
            console.error('Error en getProductById:', error);
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }

    async createProduct(req, res) {
        try {
            const { title, description, code, price, stock, category, thumbnails } = req.body;

            if (!title || !description || !code || !price || stock === undefined || !category) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Todos los campos son requeridos'
                });
            }

            const productData = {
                title,
                description,
                code,
                price,
                stock,
                category,
                thumbnails: thumbnails || [],
                owner: req.user.role === 'premium' ? req.user._id : null
            };

            const product = await productRepository.create(productData);

            res.status(201).json({
                status: 'success',
                message: 'Producto creado exitosamente',
                payload: product
            });
        } catch (error) {
            console.error('Error en createProduct:', error);
            res.status(400).json({
                status: 'error',
                message: error.message
            });
        }
    }

  
    async updateProduct(req, res) {
        try {
            const { pid } = req.params;
            const updateData = req.body;

           
            delete updateData.owner;

            const product = await productRepository.update(pid, updateData);

            if (!product) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Producto no encontrado'
                });
            }

            res.json({
                status: 'success',
                message: 'Producto actualizado exitosamente',
                payload: product
            });
        } catch (error) {
            console.error('Error en updateProduct:', error);
            res.status(400).json({
                status: 'error',
                message: error.message
            });
        }
    }

    
    async deleteProduct(req, res) {
        try {
            const { pid } = req.params;
            const product = await productRepository.delete(pid);

            if (!product) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Producto no encontrado'
                });
            }

            res.json({
                status: 'success',
                message: 'Producto eliminado exitosamente'
            });
        } catch (error) {
            console.error('Error en deleteProduct:', error);
            res.status(500).json({
                status: 'error',
                message: error.message
            });
        }
    }
}

export default new ProductController();