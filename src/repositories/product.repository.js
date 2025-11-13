import Product from '../dao/models/productModel.js';
import { ProductDTO, ProductListDTO } from '../dto/product.dto.js';

class ProductRepository {
    async create(productData) {
        const product = await Product.create(productData);
        return new ProductDTO(product);
    }

    async findById(id) {
        const product = await Product.findById(id);
        return product ? new ProductDTO(product) : null;
    }

    async findAll(filters = {}, options = {}) {
        const { page = 1, limit = 10, sort } = options;
        
        const query = Product.find(filters);
        
        if (sort) {
            query.sort(sort);
        }
        
        const products = await query
            .limit(limit)
            .skip((page - 1) * limit);
        
        const total = await Product.countDocuments(filters);
        
        return {
            products: products.map(p => new ProductListDTO(p)),
            total,
            page,
            totalPages: Math.ceil(total / limit)
        };
    }

    async update(id, updateData) {
        const product = await Product.findByIdAndUpdate(id, updateData, { new: true });
        return product ? new ProductDTO(product) : null;
    }

    async delete(id) {
        return await Product.findByIdAndDelete(id);
    }

    async updateStock(id, quantity) {
        const product = await Product.findById(id);
        if (!product) throw new Error('Product not found');
        
        if (product.stock < quantity) {
            throw new Error('Insufficient stock');
        }
        
        product.stock -= quantity;
        await product.save();
        
        return new ProductDTO(product);
    }

    async checkStock(id, quantity) {
        const product = await Product.findById(id);
        if (!product) return { available: false, reason: 'Product not found' };
        
        return {
            available: product.stock >= quantity,
            stock: product.stock,
            reason: product.stock < quantity ? 'Insufficient stock' : null
        };
    }
}

export default new ProductRepository();