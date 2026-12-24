import { Check, Pencil, Trash2 } from "lucide-react";
import React, { useState } from "react";

const Item = ({ task, position, toggle, rename, del }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  const startEditing = () => {
    setDraft(task.title);
    setEditing(true);
  };

  const save = () => {
    const title = draft.trim();
    if (title && title !== task.title) rename(task.id, title);
    setEditing(false);
  };

  return (
    <li className={task.complete ? "task task-done" : "task"}>
      <button
        type="button"
        onClick={() => toggle(task.id)}
        className={task.complete ? "check check-done" : "check"}
        aria-label={task.complete ? `Remettre « ${task.title} » à faire` : `Terminer « ${task.title} »`}
        aria-pressed={task.complete}
      >
        {task.complete && <Check size={16} strokeWidth={3} aria-hidden="true" />}
      </button>

      <div className="item">
        <span className="id idDefault" aria-hidden="true">
          {position}
        </span>
        {editing ? (
          <input
            className="input input-edit"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={save}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
              if (e.key === "Escape") setEditing(false);
            }}
            maxLength={200}
            aria-label="Modifier la tâche"
            autoFocus
          />
        ) : (
          <span className="task-title" onDoubleClick={startEditing}>
            {task.title}
          </span>
        )}
      </div>

      {!editing && (
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={startEditing}
            className="icon-button"
            aria-label={`Modifier « ${task.title} »`}
          >
            <Pencil size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => del(task.id)}
            className="icon-button icon-danger"
            aria-label={`Supprimer « ${task.title} »`}
          >
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </li>
  );
};

export default Item;
