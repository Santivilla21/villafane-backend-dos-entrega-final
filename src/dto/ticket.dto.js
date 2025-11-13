
export class TicketDTO {
    constructor(ticket) {
        this.code = ticket.code;
        this.purchase_datetime = ticket.purchase_datetime;
        this.amount = ticket.amount;
        this.purchaser = ticket.purchaser;
        this.products = ticket.products.map(p => ({
            title: p.title,
            quantity: p.quantity,
            price: p.price,
            subtotal: p.quantity * p.price
        }));
        this.status = ticket.status;
        this.failed_products = ticket.failed_products || [];
    }
}

export class PurchaseResponseDTO {
    constructor(ticket, failedProducts = []) {
        this.success = true;
        this.ticket = {
            code: ticket.code,
            purchase_datetime: ticket.purchase_datetime,
            amount: ticket.amount,
            status: ticket.status
        };
        this.purchased_products = ticket.products.length;
        this.failed_products = failedProducts.length;
        this.failed_details = failedProducts.map(fp => ({
            product_id: fp.product,
            quantity_requested: fp.quantity,
            reason: fp.reason
        }));
    }
}