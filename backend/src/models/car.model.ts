export type CarStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD';

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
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
};

export type UpdateCarDTO = Partial<Omit<CreateCarDTO, 'year'>> & {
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