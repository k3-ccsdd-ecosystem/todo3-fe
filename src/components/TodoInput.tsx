import { useState } from "react";
import { designVar, part } from "../mock/design/parts.ts";

type Props = {
  /** タスクを追加する（空のタスク名は追加しない） */
  onAdd: (todoTitle: string) => void;
};

/** タスク名を入力して追加する（SCR-1 の入力の領域: タスク名の入力, 追加する操作） */
export function TodoInput({ onAdd }: Props) {
  const [todoTitle, setTodoTitle] = useState("");

  function handleAdd() {
    const trimmed = todoTitle.trim();
    if (trimmed === "") return;
    onAdd(trimmed);
    setTodoTitle("");
  }

  return (
    <div style={{ display: "flex", gap: designVar("space.sm"), alignItems: "flex-end" }}>
      <label
        style={{ display: "flex", flexDirection: "column", gap: designVar("space.xs"), flex: 1 }}
      >
        タスク名
        <input
          type="text"
          className={part("文字の入力")}
          value={todoTitle}
          onChange={(event) => setTodoTitle(event.target.value)}
        />
      </label>
      <button type="button" className={part("主な操作")} onClick={handleAdd}>
        追加する
      </button>
    </div>
  );
}
