import { expect, type Page } from "@playwright/test";
import { openList } from "./shared/todos.ts";
import { Then, When } from "./shared/world.ts";

/** タスク名を入力して「追加する」を押す */
async function addTodo(page: Page, todoTitle: string): Promise<void> {
  await page.getByLabel("タスク名").fill(todoTitle);
  await page.getByRole("button", { name: "追加する" }).click();
}

When("タスクを追加する", async ({ page, world }) => {
  await openList(page);
  world.addedTitle = "牛乳を買う";
  await addTodo(page, world.addedTitle);
});

When("タスクをもう 1 件追加する", async ({ page, world }) => {
  await openList(page);
  world.addedTitle = "部屋を掃除する";
  await addTodo(page, world.addedTitle);
});

When("空白のみのタスク名でタスクを追加する", async ({ page }) => {
  await openList(page);
  await addTodo(page, "   ");
});

When("前後に空白のあるタスク名でタスクを追加する", async ({ page, world }) => {
  await openList(page);
  world.addedTitle = "牛乳を買う";
  await addTodo(page, "  牛乳を買う  ");
});

Then("一覧にタスクが 1 件表示される", async ({ page }) => {
  await expect(page.getByRole("listitem")).toHaveCount(1);
});

Then("一覧にタスクが 2 件表示される", async ({ page }) => {
  await expect(page.getByRole("listitem")).toHaveCount(2);
});

Then("一覧に前後の空白を除いたタスク名でタスクが 1 件表示される", async ({ page, world }) => {
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByText(world.addedTitle, { exact: true })).toBeVisible();
});
