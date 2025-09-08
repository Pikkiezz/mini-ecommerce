export interface CustomError extends Error {
  statusCode?: number;
  status?: string;
}

export interface CreateProductBody {
    name: string;
    price: number;
    description: string;
    categoryId: number;
    createdById: number;
  }
  
export interface ProductResponse {
    id: number;
    name: string;
    price: number;
    stock: number;
    imageUrl: string | null;
    description: string | null;
    categoryId: number;
    updatedById: number;
    createdAt: Date;
    updatedAt: Date;
  }

  // ------------ User Types ------------

  export interface CreateUserBody {
    username: string;
    email: string;
    password: string;
    phone: string; 
    address: string;
  }

  
  export interface LoginUserBody {
    username: string | undefined;
    email: string | undefined;
    password: string;
  }