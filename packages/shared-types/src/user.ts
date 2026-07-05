type UserRole = "customer" | "restaurant_owner" | "driver";

type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
};

export type { User, UserRole };
