import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SCR1 } from "./SCR-1.tsx";

/** モックの状態を選ぶ */
function selectState(name: string) {
  return userEvent.selectOptions(screen.getByLabelText("モックの状態"), name);
}

describe("SCR-1 タスク一覧", () => {
  it("US-1-AC1: 追加済みのタスクが一覧に表示される", async () => {
    render(<SCR1 />);
    await selectState("タスクを 2 件追加している");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("牛乳を買う")).toBeDefined();
    expect(screen.getByText("部屋を掃除する")).toBeDefined();
  });

  it("US-1-AC2: タスクが無いとき一覧にタスクが表示されない", async () => {
    render(<SCR1 />);
    await selectState("タスクが 1 件も無い");
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("US-2-AC1: 追加したタスクが一覧に表示される", async () => {
    render(<SCR1 />);
    await selectState("タスクが 1 件も無い");
    await userEvent.type(screen.getByLabelText("タスク名"), "牛乳を買う");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("牛乳を買う")).toBeDefined();
  });

  it("US-2-AC2: 既にタスクがあるときに追加しても既存のタスクが残る", async () => {
    render(<SCR1 />);
    await selectState("タスクが 1 件ある");
    await userEvent.type(screen.getByLabelText("タスク名"), "部屋を掃除する");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("牛乳を買う")).toBeDefined();
    expect(screen.getByText("部屋を掃除する")).toBeDefined();
  });

  it("US-2-AC3: タスク名が空のときは追加されず件数が変わらない", async () => {
    render(<SCR1 />);
    await selectState("タスクが 1 件ある");
    await userEvent.type(screen.getByLabelText("タスク名"), "   ");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("US-2-AC4: 前後に空白のあるタスク名は空白を除いて表示される", async () => {
    render(<SCR1 />);
    await selectState("タスクが 1 件も無い");
    await userEvent.type(screen.getByLabelText("タスク名"), "  牛乳を買う  ");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("牛乳を買う")).toBeDefined();
  });

  it("US-3-AC1: 未完了のタスクを完了にすると完了の状態になる", async () => {
    render(<SCR1 />);
    await selectState("未完了のタスクが 1 件ある");
    const checkbox = screen.getByRole("checkbox", { name: "牛乳を買う" }) as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
    await userEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);
  });

  it("US-3-AC2: 複数のタスクのうち 1 件だけを完了にする", async () => {
    render(<SCR1 />);
    await selectState("未完了のタスクが 2 件ある");
    const first = screen.getByRole("checkbox", { name: "牛乳を買う" }) as HTMLInputElement;
    const second = screen.getByRole("checkbox", { name: "部屋を掃除する" }) as HTMLInputElement;
    await userEvent.click(first);
    expect(first.checked).toBe(true);
    expect(second.checked).toBe(false);
  });

  it("US-3-AC3: 完了にしたタスクを未完了に戻すと未完了の状態になる", async () => {
    render(<SCR1 />);
    await selectState("完了のタスクが 1 件ある");
    const checkbox = screen.getByRole("checkbox", { name: "牛乳を買う" }) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
    await userEvent.click(checkbox);
    expect(checkbox.checked).toBe(false);
  });

  it("状態ごとの見え方: タスク名（タスクが完了（todos[].done が true））", async () => {
    render(<SCR1 />);
    await selectState("完了のタスクが 1 件ある");
    expect(screen.getByText("牛乳を買う").style.textDecoration).toBe("line-through");
  });

  it("US-4-AC1: タスクを削除すると一覧から消える", async () => {
    render(<SCR1 />);
    await selectState("タスクが 1 件ある");
    const row = screen.getByText("牛乳を買う").closest("li") as HTMLElement;
    await userEvent.click(within(row).getByRole("button", { name: "削除" }));
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("US-4-AC2: 複数のタスクのうち 1 件だけを削除する", async () => {
    render(<SCR1 />);
    await selectState("タスクが 2 件ある");
    const row = screen.getByText("牛乳を買う").closest("li") as HTMLElement;
    await userEvent.click(within(row).getByRole("button", { name: "削除" }));
    expect(screen.queryByText("牛乳を買う")).toBeNull();
    expect(screen.getByText("部屋を掃除する")).toBeDefined();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });
});
