export type Restaurant = {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

export type MenuItem = {
  id: string;
  restaurantId: string;
  name: string;
  description?: string;
  price: number;
  available: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};
