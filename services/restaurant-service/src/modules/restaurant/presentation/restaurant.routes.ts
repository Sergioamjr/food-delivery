import { Router, Request, Response } from "express";
import { CreateRestaurantUseCase } from "../application/create-restaurant.use-case";
import { ListRestaurantsUseCase } from "../application/list-restaurants.use-case";
import { GetRestaurantUseCase } from "../application/get-restaurant.use-case";
import { AddMenuItemUseCase } from "../application/add-menu-item.use-case";
import { ListMenuItemsUseCase } from "../application/list-menu-items.use-case";
import { UpdateMenuItemUseCase } from "../application/update-menu-item.use-case";
import { RemoveMenuItemUseCase } from "../application/remove-menu-item.use-case";
import { RestaurantRepository } from "../infrastructure/restaurant.repository";
import { MenuItemRepository } from "../infrastructure/menu-item.repository";

export function restaurantRoutes(router: Router): void {
  const restaurantRepository = new RestaurantRepository();
  const menuItemRepository = new MenuItemRepository();

  const createRestaurantUseCase = new CreateRestaurantUseCase(restaurantRepository);
  const listRestaurantsUseCase = new ListRestaurantsUseCase(restaurantRepository);
  const getRestaurantUseCase = new GetRestaurantUseCase(restaurantRepository);
  const addMenuItemUseCase = new AddMenuItemUseCase(menuItemRepository, restaurantRepository);
  const listMenuItemsUseCase = new ListMenuItemsUseCase(menuItemRepository);
  const updateMenuItemUseCase = new UpdateMenuItemUseCase(menuItemRepository);
  const removeMenuItemUseCase = new RemoveMenuItemUseCase(menuItemRepository);

  router.post("/", async (req: Request, res: Response) => {
    const { ownerId, name, description } = req.body;
    try {
      const restaurant = await createRestaurantUseCase.execute({ ownerId, name, description });
      res.status(201).json(restaurant);
    } catch (error) {
      if (error instanceof Error && error.message === "Missing required fields") {
        res.status(400).json({ error: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.get("/", async (_req: Request, res: Response) => {
    try {
      const restaurants = await listRestaurantsUseCase.execute();
      res.json(restaurants);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.get("/:id", async (req: Request, res: Response) => {
    try {
      const restaurant = await getRestaurantUseCase.execute(req.params.id);
      if (!restaurant) {
        res.status(404).json({ error: "Restaurant not found" });
        return;
      }
      res.json(restaurant);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.post("/:id/items", async (req: Request, res: Response) => {
    const { name, description, price } = req.body;
    try {
      const item = await addMenuItemUseCase.execute({
        restaurantId: req.params.id,
        name,
        description,
        price,
      });
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof Error && error.message === "Missing required fields") {
        res.status(400).json({ error: error.message });
        return;
      }
      if (error instanceof Error && error.message === "Restaurant not found") {
        res.status(404).json({ error: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.get("/:id/items", async (req: Request, res: Response) => {
    try {
      const items = await listMenuItemsUseCase.execute(req.params.id);
      res.json(items);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.patch("/:id/items/:itemId", async (req: Request, res: Response) => {
    const { name, description, price, available } = req.body;
    try {
      const item = await updateMenuItemUseCase.execute(req.params.itemId, {
        name,
        description,
        price,
        available,
      });
      if (!item) {
        res.status(404).json({ error: "Menu item not found" });
        return;
      }
      res.json(item);
    } catch (error) {
      if (error instanceof Error && error.message === "No fields to update") {
        res.status(400).json({ error: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.delete("/:id/items/:itemId", async (req: Request, res: Response) => {
    try {
      const deleted = await removeMenuItemUseCase.execute(req.params.itemId);
      if (!deleted) {
        res.status(404).json({ error: "Menu item not found" });
        return;
      }
      res.status(204).send();
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
}
