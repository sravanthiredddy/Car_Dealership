export type CarStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD';

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  quantity: number;
  status: CarStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateCarDTO = {
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  quantity?: number;
};

export type UpdateCarDTO = {
  make?: string;
  model?: string;
  price?: number;
  mileage?: number;
  quantity?: number;
  status?: CarStatus;
};

export type CarFilterDTO = {
  make?: string;
  model?: string;
  minYear?: number;
  maxYear?: number;
  minPrice?: number;
  maxPrice?: number;
  status?: CarStatus;
};