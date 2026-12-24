import React from "react";
import Item from "./Item";

const FILTERS = [
  { key: "toutes", label: "Toutes" },
  { key: "a-faire", label: "À faire" },
  { key: "terminees", label: "Terminées" },
];

const EMPTY_MESSAGES = {
  "a-faire": "Plus rien à faire, bravo !",
  terminees: "Aucune tâche terminée pour l'instant.",
};

const List = ({
  tasks,
  filter,
  setFilter,
  toggle,
  rename,
  del,
  clearCompleted,
  completeCount,
  remainingCount,
}) => {
  if (tasks.length === 0) {
    return (
      <section className="box">
        <h2 className="font-bold text-center text-accent">
          Génial, tu n'as rien à faire !
        </h2>
      </section>
    );
  }

  const visible = tasks
    .map((task, index) => ({ task, position: index + 1 }))
    .filter(({ task }) =>
      filter === "a-faire" ? !task.complete : filter === "terminees" ? task.complete : true
    );
  const progress = Math.round((completeCount / tasks.length) * 100);

  return (
    <section className="box flex flex-col gap-4">
      <h2 className="font-bold">
        {remainingCount === 0 ? (
          "Tout est fait, bravo !"
        ) : (
          <>
            Il te reste <span className="important">{remainingCount}</span>{" "}
            {remainingCount > 1 ? "tâches" : "tâche"} à accomplir
          </>
        )}
      </h2>

      {/* Progression */}
      <div className="flex items-center gap-3">
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Tâches terminées"
        >
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="color-gray text-sm shrink-0">
          {completeCount} sur {tasks.length}
        </span>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer les tâches">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={filter === key ? "filter filter-active" : "filter"}
              aria-pressed={filter === key}
            >
              {label}
            </button>
          ))}
        </div>
        {completeCount > 0 && (
          <button type="button" onClick={clearCompleted} className="filter">
            Effacer les terminées
          </button>
        )}
      </div>

      {visible.length > 0 ? (
        <ul className="flex flex-col gap-2.5">
          {visible.map(({ task, position }) => (
            <Item
              key={task.id}
              task={task}
              position={position}
              toggle={toggle}
              rename={rename}
              del={del}
            />
          ))}
        </ul>
      ) : (
        <p className="color-gray text-center py-4">{EMPTY_MESSAGES[filter]}</p>
      )}
    </section>
  );
};

export default List;
