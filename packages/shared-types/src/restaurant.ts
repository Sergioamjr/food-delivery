type Item = {
  id: string;
  name: string;
  description: string;
  price: number;
  available: boolean;
};

type Restaurant = {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  items: Item[];
};

export type { Restaurant, Item };
