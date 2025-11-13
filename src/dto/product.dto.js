
export class ProductDTO {
    constructor(product) {
        this.id = product._id;
        this.title = product.title;
        this.description = product.description;
        this.code = product.code;
        this.price = product.price;
        this.status = product.status;
        this.stock = product.stock;
        this.category = product.category;
        this.thumbnails = product.thumbnails || [];
        this.owner = product.owner;
    }
}


export class ProductListDTO {
    constructor(product) {
        this.id = product._id;
        this.title = product.title;
        this.price = product.price;
        this.stock = product.stock;
        this.category = product.category;
        this.thumbnail = product.thumbnails && product.thumbnails[0] ? product.thumbnails[0] : null;
        this.available = product.stock > 0;
    }
}