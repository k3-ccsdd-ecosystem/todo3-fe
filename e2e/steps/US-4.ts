import { expect, type Page } from "@playwright/test";
import { openList, seedTodos } from "./shared/todos.ts";
import { Given, Then, When } from "./shared/world.ts";

/** タスク名の行の「削除」を押す */
async function deleteTodo(page: Page, todoTitle: string): Promise<void> {
  await page
    .getByRole("listitem")
    .filter({ hasText: todoTitle })
    .getByRole("button", { name: "削除" })
    .click();
}

Given("タスクが 2 件ある", async ({ request, world }) => {
  await seedTodos(request, world, "タスクが 2 件ある");
});

When("そのタスクを削除する", async ({ page, world }) => {
  await openList(page);
  world.operatedTitle = world.seededTitles[0] ?? "";
  await deleteTodo(page, world.operatedTitle);
});

When("そのうちの 1 件を削除する", async ({ page, world }) => {
  await openList(page);
  world.operatedTitle = world.seededTitles[0] ?? "";
  world.otherTitle = world.seededTitles[1] ?? "";
  await deleteTodo(page, world.operatedTitle);
});

Then("一覧に削除したタスクが表示されない", async ({ page, world }) => {
  await expect(page.getByRole("listitem").filter({ hasText: world.operatedTitle })).toHaveCount(0);
});

Then("一覧にもう 1 件のタスクが表示される", async ({ page, world }) => {
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByText(world.otherTitle, { exact: true })).toBeVisible();
});
