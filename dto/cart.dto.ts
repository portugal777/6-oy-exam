export interface AddToCartDto {
    user_id: number;
    product_id: number;
    quantity: number;
}

export interface UpdateCartItemDto {
    quantity: number;
}
