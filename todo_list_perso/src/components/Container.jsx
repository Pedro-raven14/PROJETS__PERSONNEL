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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // stockage indisponible (navigation privée pleine…) : on continue sans enregistrer
    }
  }, [tasks]);

  const add = (title) => {
    const newtask = {
      // identifiant unique, même après des suppressions
      id: tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1,
      title: title,
      complete: false,
    };
    setTasks([...tasks, newtask]);
  };

  const edit = (id, completevalue) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, complete: completevalue } : task
      )
    );
  };

  const del = (id) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const completetask = tasks.filter((task) => task.complete).length;
  const incompletetask = tasks.length - completetask

  return (
    <main>
      <Header />
      <Input add={add} />
      <List tasks={tasks} edit={edit} del={del} incompletetask={incompletetask} />
      <Footer completetask={completetask} />
    </main>
  );
};

export default Container;
