import React, { useEffect, useState } from "react";
import Header from "./enfants/Header";
import Input from "./enfants/Input";
import List from "./enfants/List";
import Footer from "./enfants/Footer";

const STORAGE_KEY = "todo_list_perso_tasks";

const Container = () => {
  // Les tâches sont enregistrées dans le navigateur (localStorage)
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [filter, setFilter] = useState("toutes");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // stockage indisponible (navigation privée pleine…) : on continue sans enregistrer
    }
  }, [tasks]);

  const add = (title) => {
    const newTask = {
      // identifiant unique, même après des suppressions
      id: tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1,
      title: title.trim(),
      complete: false,
    };
    setTasks([...tasks, newTask]);
  };

  const toggle = (id) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, complete: !task.complete } : task
      )
    );
  };

  const rename = (id, title) => {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, title } : task)));
  };

  const del = (id) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const clearCompleted = () => {
    setTasks(tasks.filter((task) => !task.complete));
  };

  const completeCount = tasks.filter((task) => task.complete).length;
  const remainingCount = tasks.length - completeCount;

  return (
    <main>
      <Header />
      <Input add={add} />
      <List
        tasks={tasks}
        filter={filter}
        setFilter={setFilter}
        toggle={toggle}
        rename={rename}
        del={del}
        clearCompleted={clearCompleted}
        completeCount={completeCount}
        remainingCount={remainingCount}
      />
      <Footer completeCount={completeCount} />
    </main>
  );
};

export default Container;
