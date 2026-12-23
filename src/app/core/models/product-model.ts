export interface ProductModel {
    id: number;
    name: string;
    code: string;
    brand: string;
    price: number;
    stock: boolean;
    category?: string;
    carMake?: string;
    image?: string;
}
