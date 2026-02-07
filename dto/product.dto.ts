export interface CreateProductDto {
    name: string;
    description?: string;
    price: number;
    discount_price?: number;
    stock: number;
    category_id: number;
    images: string[];
    brand?: string;
}

export interface UpdateProductDto {
    name?: string;
    description?: string;
    price?: number;
    discount_price?: number;
    stock?: number;
    category_id?: number;
    images?: string[];
    brand?: string;
    rating?: number;
    reviews_count?: number;
}
