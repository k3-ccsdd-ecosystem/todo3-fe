import { test as base, createBdd } from "playwright-bdd";

/** シナリオ内でステップ間に引き継ぐ値 */
export type World = {
  /** Given で BE に登録したタスクの名前（登録した順） */
  seededTitles: string[];
  /** When で追加したタスクの名前（前後の空白を除いた表示の値） */
  addedTitle: string;
  /** When で操作した（完了・未完了・削除）タスクの名前 */
  operatedTitle: string;
  /** 操作しなかったもう 1 件のタスクの名前 */
  otherTitle: string;
};

export const test = base.extend<{ world: World }>({
  // biome-ignore lint/correctness/noEmptyPattern: Playwright のフィクスチャは第 1 引数の分割代入を要する
  world: async ({}, use) => {
    await use({ seededTitles: [], addedTitle: "", operatedTitle: "", otherTitle: "" });
  },
});

export const { Given, When, Then } = createBdd(test);
