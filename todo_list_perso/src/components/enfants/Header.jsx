import { Container } from "lucide-react";
import React from "react";

// Date du jour en toutes lettres, par exemple « mercredi 24 décembre »
const today = new Date().toLocaleDateString("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const Header = () => {
  return (
    <header className="flex flex-wrap justify-between items-center gap-3">
      <div className="flex items-center">
        <Container size={45} className="mr-3 shrink-0" aria-hidden="true" />
        <div>
          <h1 className="font-bold">Ma todo list</h1>
          <code className="color-gray text-sm">
            Élimine toutes tes tâches, aujourd'hui aussi.
          </code>
        </div>
      </div>
      <code className="color-primary text-sm first-letter:uppercase">{today}</code>
    </header>
  );
};

export default Header;
