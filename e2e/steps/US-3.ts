import { expect } from "@playwright/test";
import { openList, seedTodos } from "./shared/todos.ts";
import { Given, Then, When } from "./shared/world.ts";

Given("未完了のタスクが 1 件ある", async ({ request, world }) => {
  await seedTodos(request, world, "未完了のタスクが 1 件ある");
});

Given("未完了のタスクが 2 件ある", async ({ request, world }) => {
  await seedTodos(request, world, "未完了のタスクが 2 件ある");
});

Given("完了のタスクが 1 件ある", async ({ request, world }) => {
  await seedTodos(request, world, "完了のタスクが 1 件ある");
});

When("そのタスクを完了にする", async ({ page, world }) => {
  await openList(page);
  world.operatedTitle = world.seededTitles[0] ?? "";
  await page.getByRole("checkbox", { name: world.operatedTitle }).click();
});

When("そのうちの 1 件を完了にする", async ({ page, world }) => {
  await openList(page);
  world.operatedTitle = world.seededTitles[0] ?? "";
  world.otherTitle = world.seededTitles[1] ?? "";
  await page.getByRole("checkbox", { name: world.operatedTitle }).click();
});

When("そのタスクを未完了に戻す", async ({ page, world }) => {
  await openList(page);
  world.operatedTitle = world.seededTitles[0] ?? "";
  await page.getByRole("checkbox", { name: world.operatedTitle }).click();
});

Then("一覧でそのタスクが完了の状態で表示される", async ({ page, world }) => {
  await expect(page.getByRole("checkbox", { name: world.operatedTitle })).toBeChecked();
});

Then("一覧で完了にしたタスクが完了の状態で表示される", async ({ page, world }) => {
  await expect(page.getByRole("checkbox", { name: world.operatedTitle })).toBeChecked();
});

Then("一覧でもう 1 件のタスクが未完了のまま表示される", async ({ page, world }) => {
  await expect(page.getByRole("checkbox", { name: world.otherTitle })).not.toBeChecked();
});

Then("一覧でそのタスクが未完了の状態で表示される", async ({ page, world }) => {
  await expect(page.getByRole("checkbox", { name: world.operatedTitle })).not.toBeChecked();
});
