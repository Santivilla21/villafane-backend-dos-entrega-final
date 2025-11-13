import Cart from "./models/cartModel.js";

class cartDBManager {

    constructor(productDBManager) {
        this.productDBManager = productDBManager;
    }

    async getAllCarts() {
        return await Cart.find().populate('products.product');
    }

    async getProductsFromCartByID(cid) {
        const cart = await Cart.findById(cid).populate('products.product');

        if (!cart) throw new Error(`El carrito ${cid} no existe!`);
        
        return cart;
    }

    async createCart() {
        return await Cart.create({ products: [] });
    }

    async addProductByID(cid, pid) {
        await this.productDBManager.getProductByID(pid);

        const cart = await Cart.findById(cid);

        if (!cart) throw new Error(`El carrito ${cid} no existe!`);
    
        const existingProduct = cart.products.find(
            item => item.product.toString() === pid
        );

        if (existingProduct) {
            existingProduct.quantity += 1;
        } else {
            cart.products.push({
                product: pid,
                quantity: 1
            });
        }

        await cart.save();

        return await this.getProductsFromCartByID(cid);
    }

    async deleteProductByID(cid, pid) {
        await this.productDBManager.getProductByID(pid);

        const cart = await Cart.findById(cid);

        if (!cart) throw new Error(`El carrito ${cid} no existe!`);
    
        cart.products = cart.products.filter(
            item => item.product.toString() !== pid
        );

        await cart.save();
        
        return await this.getProductsFromCartByID(cid);
    }

    async updateAllProducts(cid, products) {
        for (const item of products) {
            if (!item.product || !item.quantity) {
                throw new Error('Cada producto debe tener "product" y "quantity"');
            }
            await this.productDBManager.getProductByID(item.product);
        }

        const cart = await Cart.findById(cid);
        
        if (!cart) throw new Error(`El carrito ${cid} no existe!`);

        cart.products = products;
        await cart.save();
        
        return await this.getProductsFromCartByID(cid);
    }

    async updateProductByID(cid, pid, quantity) {
        const parsedQuantity = parseInt(quantity);
        
        if (isNaN(parsedQuantity) || parsedQuantity <= 0) {
            throw new Error('La cantidad debe ser un número positivo');
        }

        await this.productDBManager.getProductByID(pid);

        const cart = await Cart.findById(cid);

        if (!cart) throw new Error(`El carrito ${cid} no existe!`);
    
        const productInCart = cart.products.find(
            item => item.product.toString() === pid
        );

        if (!productInCart) {
            throw new Error(`El producto ${pid} no existe en el carrito ${cid}!`);
        }

        productInCart.quantity = parsedQuantity;

        await cart.save();

        return await this.getProductsFromCartByID(cid);
    }

    async deleteAllProducts(cid) {
        const cart = await Cart.findById(cid);
        
        if (!cart) throw new Error(`El carrito ${cid} no existe!`);

        cart.products = [];
        await cart.save();
        
        return await this.getProductsFromCartByID(cid);
    }
}

export { cartDBManager };