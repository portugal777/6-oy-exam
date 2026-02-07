export interface RegisterUserDto {
    email: string;
    password: string;
    full_name: string;
    phone: string;
    address?: string;
}

export interface LoginUserDto {
    email: string;
    password: string;
}

export interface UpdateUserDto {
    full_name?: string;
    phone?: string;
    address?: string;
    password?: string;
}
