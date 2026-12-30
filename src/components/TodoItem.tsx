import { designVar, part } from "../mock/design/parts.ts";

/** 一覧の 1 件のタスク */
export type Todo = { todoTitle: string; done: boolean };

type Props = {
  todo: Todo;
  /** 完了状態を変える（選ぶ入力のチェックの状態） */
  onToggleDone: (done: boolean) => void;
  /** このタスクを削除する */
  onDelete: () => void;
};

/** 一覧の 1 行としてタスク名と完了・削除の操作を表示する（SCR-1: タスク名, 完了にする操作, 削除する操作） */
export function TodoItem({ todo, onToggleDone, onDelete }: Props) {
  return (
    <li className={part("一覧の行")}>
      <label style={{ display: "flex", alignItems: "center", gap: designVar("space.sm"), flex: 1 }}>
        <input
          type="checkbox"
          className={part("選ぶ入力")}
          checked={todo.done}
          onChange={(event) => onToggleDone(event.target.checked)}
        />
        <span
          className={part("本文")}
          style={todo.done ? { margin: 0, textDecoration: "line-through" } : { margin: 0 }}
        >
          {todo.todoTitle}
        </span>
      </label>
      <button type="button" className={part("注意を要する操作")} onClick={onDelete}>
        削除
      </button>
    </li>
  );
}
