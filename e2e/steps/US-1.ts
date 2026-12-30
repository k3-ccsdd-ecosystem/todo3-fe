import { expect } from "@playwright/test";
import { openList, seedTodos } from "./shared/todos.ts";
import { Given, Then, When } from "./shared/world.ts";

Given("タスクを 2 件追加している", async ({ request, world }) => {
  await seedTodos(request, world, "タスクを 2 件追加している");
});

When("一覧を開く", async ({ page }) => {
  await openList(page);
});

Then("一覧に 2 件のタスクが表示される", async ({ page }) => {
  await expect(page.getByRole("listitem")).toHaveCount(2);
});
