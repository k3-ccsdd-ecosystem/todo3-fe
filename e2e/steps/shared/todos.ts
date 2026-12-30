import { type APIRequestContext, expect, type Page } from "@playwright/test";
import { BE_URL } from "../../../scripts/e2e-backend.ts";
import { mockState } from "../../../scripts/e2e-data.ts";
import type { World } from "./world.ts";
import { Given, Then } from "./world.ts";

/** 前提のデータのタスク（モックデータの値） */
type SeedTodo = { todoTitle: string; done: boolean };

/**
 * 画面仕様の「状態」のモックデータの値で BE に前提のデータを作る。
 * 登録は契約（openapi.yaml）の操作だけで行い、done が true のタスクは作成の後に PATCH で完了にする。
 */
export async function seedTodos(
  request: APIRequestContext,
  world: World,
  state: string,
): Promise<void> {
  const { todos } = mockState("SCR-1", state) as { todos: SeedTodo[] };
  for (const todo of todos) {
    const created = await request.post(`${BE_URL}/todos`, { data: { todoTitle: todo.todoTitle } });
    expect(created.ok()).toBe(true);
    if (todo.done) {
      const { id } = (await created.json()) as { id: string };
      const updated = await request.patch(`${BE_URL}/todos/${id}`, { data: { done: true } });
      expect(updated.ok()).toBe(true);
    }
  }
  world.seededTitles = todos.map((todo) => todo.todoTitle);
}

/** 一覧の画面を開く（API につないだ FE が BE の一覧を読み込む） */
export async function openList(page: Page): Promise<void> {
  await page.goto("/");
}

Given("タスクが 1 件も無い", async ({ request, world }) => {
  await seedTodos(request, world, "タスクが 1 件も無い");
});

Given("タスクが 1 件ある", async ({ request, world }) => {
  await seedTodos(request, world, "タスクが 1 件ある");
});

Then("一覧にタスクが表示されない", async ({ page }) => {
  await expect(page.getByRole("listitem")).toHaveCount(0);
});
