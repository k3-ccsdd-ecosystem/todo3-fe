import { type Todo, TodoItem } from "./TodoItem.tsx";

type Props = {
  todos: Todo[];
  /** index のタスクの完了状態を変える */
  onToggleDone: (index: number, done: boolean) => void;
  /** index のタスクを削除する */
  onDelete: (index: number) => void;
};

/** タスクの一覧を行で表示する（タスクが無いときは行を表示しない） */
export function TodoList({ todos, onToggleDone, onDelete }: Props) {
  return (
    <ul style={{ margin: 0, padding: 0 }}>
      {todos.map((todo, index) => (
        <TodoItem
          key={index}
          todo={todo}
          onToggleDone={(done) => onToggleDone(index, done)}
          onDelete={() => onDelete(index)}
        />
      ))}
    </ul>
  );
}
