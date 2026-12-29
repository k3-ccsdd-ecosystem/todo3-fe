import mockData from "../../docs/03-ui/mock-data/SCR-1.json";
import { TodoInput } from "../components/TodoInput.tsx";
import type { Todo } from "../components/TodoItem.tsx";
import { TodoList } from "../components/TodoList.tsx";
import { designVar } from "../mock/design/parts.ts";
import { MockStatePicker } from "../mock/MockStatePicker.tsx";
import { type MockData, useMockState } from "../mock/useMockState.ts";

/** SCR-1 の表示データ（タスクの一覧） */
type Values = { todos: Todo[] };

const data: MockData<Record<string, Values>> = mockData;

/** SCR-1 タスク一覧。タスクの一覧を見て、タスクの追加・完了・削除を行う */
export function SCR1() {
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
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: designVar("space.lg"),
        padding: designVar("space.lg"),
      }}
    >
      <MockStatePicker names={names} value={state} onChange={setState} />
      <TodoInput onAdd={addTodo} />
      <TodoList todos={todos} onToggleDone={toggleDone} onDelete={deleteTodo} />
    </div>
  );
}
