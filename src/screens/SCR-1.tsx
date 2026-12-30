import { useEffect, useState } from "react";
import mockData from "../../docs/03-ui/mock-data/SCR-1.json";
import { client } from "../api/client.ts";
import type { components } from "../api/schema.d.ts";
import { TodoInput } from "../components/TodoInput.tsx";
import type { Todo } from "../components/TodoItem.tsx";
import { TodoList } from "../components/TodoList.tsx";
import { isMock } from "../mock/data-source.ts";
import { designVar, part } from "../mock/design/parts.ts";
import { MockStatePicker } from "../mock/MockStatePicker.tsx";
import { failureMessage, request } from "../mock/request.ts";
import { type MockData, useMockState } from "../mock/useMockState.ts";

/** SCR-1 の表示データ（タスクの一覧） */
type Values = { todos: Todo[] };

/** API の応答のタスク（識別子を持つ。完了・削除の要求に id を使う） */
type ApiTodo = components["schemas"]["Todo"];

const data: MockData<Record<string, Values>> = mockData;

/** SCR-1 タスク一覧。タスクの一覧を見て、タスクの追加・完了・削除を行う */
export function SCR1() {
  return isMock() ? <SCR1Mock /> : <SCR1Api />;
}

type SCR1ViewProps = {
  todos: Todo[];
  /** タスクを追加する（空のタスク名は追加しない） */
  onAdd: (todoTitle: string) => void;
  /** index のタスクの完了状態を変える */
  onToggleDone: (index: number, done: boolean) => void;
  /** index のタスクを削除する */
  onDelete: (index: number) => void;
  /** 画面を開くときの通信のエラー（タスクの一覧の領域に出す） */
  listError?: string;
  /** 追加する操作の通信のエラー（追加する操作の近くに出す） */
  addError?: string;
  /** 完了にする操作の通信のエラー（完了にする操作の近く、一覧の領域に出す） */
  toggleError?: string;
  /** 削除する操作の通信のエラー（削除する操作の近く、一覧の領域に出す） */
  deleteError?: string;
};

/** 表示データを受け取って画面を描く部分（モックと API で共通） */
function SCR1View({
  todos,
  onAdd,
  onToggleDone,
  onDelete,
  listError,
  addError,
  toggleError,
  deleteError,
}: SCR1ViewProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: designVar("space.lg"),
        padding: designVar("space.lg"),
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: designVar("space.xs") }}>
        <TodoInput onAdd={onAdd} />
        {addError ? (
          <p role="alert" className={part("違反時の表示")} style={{ margin: 0 }}>
            {addError}
          </p>
        ) : null}
      </div>
      {listError ? (
        <p role="alert" className={part("違反時の表示")} style={{ margin: 0 }}>
          {listError}
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: designVar("space.xs") }}>
          <TodoList todos={todos} onToggleDone={onToggleDone} onDelete={onDelete} />
          {toggleError ? (
            <p role="alert" className={part("違反時の表示")} style={{ margin: 0 }}>
              {toggleError}
            </p>
          ) : null}
          {deleteError ? (
            <p role="alert" className={part("違反時の表示")} style={{ margin: 0 }}>
              {deleteError}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}

/** モックデータで表示データを用意する部分（モックの起動と単体試験。段階 3 のとおり） */
function SCR1Mock() {
  const { names, state, setState, values, setValues } = useMockState(data);
  const todos = values.todos;

  function addTodo(todoTitle: string) {
    setValues({ ...values, todos: [...todos, { todoTitle, done: false }] });
  }

  function toggleDone(index: number, done: boolean) {
    setValues({
      ...values,
      todos: todos.map((todo, i) => (i === index ? { ...todo, done } : todo)),
    });
  }

  function deleteTodo(index: number) {
    setValues({ ...values, todos: todos.filter((_, i) => i !== index) });
  }

  return (
    <>
      <MockStatePicker names={names} value={state} onChange={setState} />
      <SCR1View todos={todos} onAdd={addTodo} onToggleDone={toggleDone} onDelete={deleteTodo} />
    </>
  );
}

/** API で表示データを用意する部分（npm run dev:api）。応答が無いときとエラー応答で通信のエラーを出す */
function SCR1Api() {
  const [todos, setTodos] = useState<ApiTodo[]>([]);
  const [listError, setListError] = useState<string>();
  const [addError, setAddError] = useState<string>();
  const [toggleError, setToggleError] = useState<string>();
  const [deleteError, setDeleteError] = useState<string>();

  async function loadTodos() {
    const result = await request(() => client.GET("/todos"));
    if (!result.ok) {
      setListError(failureMessage("タスクの一覧を取得"));
      return;
    }
    setListError(undefined);
    setTodos(result.data ?? []);
  }

  useEffect(() => {
    void loadTodos();
  }, []);

  async function addTodo(todoTitle: string) {
    const result = await request(() => client.POST("/todos", { body: { todoTitle } }));
    if (!result.ok) {
      setAddError(failureMessage("タスクを追加"));
      return;
    }
    setAddError(undefined);
    if (result.data) {
      const created = result.data;
      setTodos((prev) => [...prev, created]);
    }
  }

  async function toggleDone(index: number, done: boolean) {
    const target = todos[index];
    if (!target) return;
    const result = await request(() =>
      client.PATCH("/todos/{id}", { params: { path: { id: target.id } }, body: { done } }),
    );
    if (!result.ok) {
      setToggleError(failureMessage("タスクを完了に"));
      return;
    }
    setToggleError(undefined);
    if (result.data) {
      const updated = result.data;
      setTodos((prev) => prev.map((todo, i) => (i === index ? updated : todo)));
    }
  }

  async function deleteTodo(index: number) {
    const target = todos[index];
    if (!target) return;
    const result = await request(() =>
      client.DELETE("/todos/{id}", { params: { path: { id: target.id } } }),
    );
    if (!result.ok) {
      setDeleteError(failureMessage("タスクを削除"));
      return;
    }
    setDeleteError(undefined);
    setTodos((prev) => prev.filter((_, i) => i !== index));
  }

  const viewTodos: Todo[] = todos.map((todo) => ({ todoTitle: todo.todoTitle, done: todo.done }));

  return (
    <SCR1View
      todos={viewTodos}
      onAdd={addTodo}
      onToggleDone={toggleDone}
      onDelete={deleteTodo}
      listError={listError}
      addError={addError}
      toggleError={toggleError}
      deleteError={deleteError}
    />
  );
}
