export interface CreateOrderDto {
    user_id: number;
    shipping_address: string;
    shipping_city: string;
    shipping_postal_code: string;
    shipping_phone: string;
    payment_method: 'cash' | 'card' | 'online';
    notes?: string;
}

export interface UpdateOrderStatusDto {
    status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
}

export interface UpdatePaymentStatusDto {
    payment_status: 'pending' | 'paid' | 'failed';
}
