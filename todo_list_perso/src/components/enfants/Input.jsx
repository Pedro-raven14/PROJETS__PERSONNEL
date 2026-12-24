import { Plus, Smile } from "lucide-react";
import React, { useState } from "react";

const Input = ({ add }) => {
  const [title, setTitle] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (title.trim()) {
      add(title);
      setTitle("");
    }
  };

  return (
    <section className="box mt-10 mb-5">
      <h2 className="font-bold flex items-center gap-3">
        Ajoute une tâche, Big Bro
        <Smile size={26} className="text-green-500" aria-hidden="true" />
      </h2>
      <form
        className="mt-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
        onSubmit={submit}
      >
        <label htmlFor="new-task" className="sr-only">
          Nouvelle tâche
        </label>
        <input
          id="new-task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input"
          type="text"
          placeholder="Écris ta tâche ici…"
          maxLength={200}
          autoComplete="off"
        />
        <button className="button-primary justify-center shrink-0" type="submit">
          <Plus size={18} aria-hidden="true" />
          Ajouter
        </button>
      </form>
    </section>
  );
};

export default Input;
