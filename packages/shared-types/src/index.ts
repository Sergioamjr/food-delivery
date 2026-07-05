// TODO: create user.ts, restaurant.ts, order.ts and export them here
// Example: export * from './user';

// Learning goal: TypeScript interfaces shared across ALL services.
// If you change a field name here, TypeScript will error in every service that uses it.
// This is how you enforce contracts across microservices at compile time.

export * from "./user";
export * from "./restaurant";
export * from "./order";
