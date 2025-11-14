import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        default: () => `TICKET-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
    },
    purchase_datetime: {
        type: Date,
        default: Date.now,
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    purchaser: {
        type: String,
        required: true
    },
    products: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',  
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        title: {
            type: String,
            required: true
        }
    }],
    status: {
        type: String,
        enum: ['pending', 'completed', 'partial', 'cancelled'],
        default: 'completed'
    },
    failed_products: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product'  
        },
        quantity: {
            type: Number
        },
        reason: {
            type: String
        }
    }]
}, {
    timestamps: true
});

export default mongoose.model('Ticket', ticketSchema);