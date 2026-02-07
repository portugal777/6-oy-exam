export interface CreateCategoryDto {
    name: string;
    description?: string;
    image_url?: string;
}

export interface UpdateCategoryDto {
    name?: string;
    description?: string;
    image_url?: string;
}
