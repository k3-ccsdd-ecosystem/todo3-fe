import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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

/** API の応答のタスク（id を持つ） */
type ApiTodo = { id: string; todoTitle: string; done: boolean };

/** 1 件のタスクを返す初期の一覧（操作の試験で、読み込みの完了を待ってから操作する） */
function seed(): ApiTodo[] {
  return [{ id: "1", todoTitle: "牛乳を買う", done: false }];
}

const errorBody = { code: "internal_error", message: "想定外のエラーが発生しました" };

/** fetch を、要求のメソッドで応答を決める関数で置き換える */
function stubFetch(respond: (method: string) => Promise<Response>) {
  vi.stubGlobal(
    "fetch",
    vi.fn((input: Request) => respond(input.method)),
  );
}

describe("SCR-1 タスク一覧（API 接続）", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_DATA_SOURCE", "api");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("API-1: 一覧の取得で API の応答を表示する", async () => {
    stubFetch(async () =>
      Response.json(
        [
          { id: "1", todoTitle: "牛乳を買う", done: false },
          { id: "2", todoTitle: "部屋を掃除する", done: true },
        ],
        { status: 200 },
      ),
    );
    render(<SCR1 />);
    expect(await screen.findByText("牛乳を買う")).toBeDefined();
    expect(screen.getByText("部屋を掃除する")).toBeDefined();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    const done = screen.getByRole("checkbox", { name: "部屋を掃除する" }) as HTMLInputElement;
    expect(done.checked).toBe(true);
  });

  it("API-2: 追加で API に作成を送り、応答のタスクを表示する", async () => {
    stubFetch(async (method) => {
      if (method === "POST") {
        return Response.json(
          { id: "2", todoTitle: "部屋を掃除する", done: false },
          { status: 201 },
        );
      }
      return Response.json(seed(), { status: 200 });
    });
    render(<SCR1 />);
    expect(await screen.findByText("牛乳を買う")).toBeDefined();
    await userEvent.type(screen.getByLabelText("タスク名"), "部屋を掃除する");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(await screen.findByText("部屋を掃除する")).toBeDefined();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("API-3: 完了状態の更新を API に送り、応答の状態を表示する", async () => {
    stubFetch(async (method) => {
      if (method === "PATCH") {
        return Response.json({ id: "1", todoTitle: "牛乳を買う", done: true }, { status: 200 });
      }
      return Response.json(seed(), { status: 200 });
    });
    render(<SCR1 />);
    const checkbox = (await screen.findByRole("checkbox", {
      name: "牛乳を買う",
    })) as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
    await userEvent.click(checkbox);
    await waitFor(() => expect(checkbox.checked).toBe(true));
  });

  it("API-4: 削除を API に送り、一覧から消す", async () => {
    stubFetch(async (method) => {
      if (method === "DELETE") return new Response(null, { status: 204 });
      return Response.json(seed(), { status: 200 });
    });
    render(<SCR1 />);
    const row = (await screen.findByText("牛乳を買う")).closest("li") as HTMLElement;
    await userEvent.click(within(row).getByRole("button", { name: "削除" }));
    await waitFor(() => expect(screen.queryAllByRole("listitem")).toHaveLength(0));
  });

  it("通信のエラー: 画面を開く（応答が無い）", async () => {
    stubFetch(async () => {
      throw new TypeError("Failed to fetch");
    });
    render(<SCR1 />);
    const alert = await screen.findByText("タスクの一覧を取得できませんでした");
    expect(alert.getAttribute("role")).toBe("alert");
  });

  it("通信のエラー: 画面を開く（エラー応答）", async () => {
    stubFetch(async () => Response.json(errorBody, { status: 500 }));
    render(<SCR1 />);
    const alert = await screen.findByText("タスクの一覧を取得できませんでした");
    expect(alert.getAttribute("role")).toBe("alert");
  });

  it("通信のエラー: 追加する操作（応答が無い）", async () => {
    stubFetch(async (method) => {
      if (method === "POST") throw new TypeError("Failed to fetch");
      return Response.json(seed(), { status: 200 });
    });
    render(<SCR1 />);
    await screen.findByText("牛乳を買う");
    await userEvent.type(screen.getByLabelText("タスク名"), "部屋を掃除する");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(await screen.findByText("タスクを追加できませんでした")).toBeDefined();
  });

  it("通信のエラー: 追加する操作（エラー応答）", async () => {
    stubFetch(async (method) => {
      if (method === "POST") return Response.json(errorBody, { status: 500 });
      return Response.json(seed(), { status: 200 });
    });
    render(<SCR1 />);
    await screen.findByText("牛乳を買う");
    await userEvent.type(screen.getByLabelText("タスク名"), "部屋を掃除する");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(await screen.findByText("タスクを追加できませんでした")).toBeDefined();
  });

  it("通信のエラー: 完了にする操作（応答が無い）", async () => {
    stubFetch(async (method) => {
      if (method === "PATCH") throw new TypeError("Failed to fetch");
      return Response.json(seed(), { status: 200 });
    });
    render(<SCR1 />);
    const checkbox = await screen.findByRole("checkbox", { name: "牛乳を買う" });
    await userEvent.click(checkbox);
    expect(await screen.findByText("タスクを完了にできませんでした")).toBeDefined();
  });

  it("通信のエラー: 完了にする操作（エラー応答）", async () => {
    stubFetch(async (method) => {
      if (method === "PATCH") return Response.json(errorBody, { status: 500 });
      return Response.json(seed(), { status: 200 });
    });
    render(<SCR1 />);
    const checkbox = await screen.findByRole("checkbox", { name: "牛乳を買う" });
    await userEvent.click(checkbox);
    expect(await screen.findByText("タスクを完了にできませんでした")).toBeDefined();
  });

  it("通信のエラー: 削除する操作（応答が無い）", async () => {
    stubFetch(async (method) => {
      if (method === "DELETE") throw new TypeError("Failed to fetch");
      return Response.json(seed(), { status: 200 });
    });
    render(<SCR1 />);
    const row = (await screen.findByText("牛乳を買う")).closest("li") as HTMLElement;
    await userEvent.click(within(row).getByRole("button", { name: "削除" }));
    expect(await screen.findByText("タスクを削除できませんでした")).toBeDefined();
  });

  it("通信のエラー: 削除する操作（エラー応答）", async () => {
    stubFetch(async (method) => {
      if (method === "DELETE") return Response.json(errorBody, { status: 500 });
      return Response.json(seed(), { status: 200 });
    });
    render(<SCR1 />);
    const row = (await screen.findByText("牛乳を買う")).closest("li") as HTMLElement;
    await userEvent.click(within(row).getByRole("button", { name: "削除" }));
    expect(await screen.findByText("タスクを削除できませんでした")).toBeDefined();
  });
});
