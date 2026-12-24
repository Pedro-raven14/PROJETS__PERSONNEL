import React from "react";

const Footer = ({ completeCount }) => {
  return (
    <footer className="text-center mt-6 color-gray text-sm flex flex-col gap-1">
      {completeCount > 0 && (
        <p className="text-white">
          Tu as éliminé {completeCount} {completeCount > 1 ? "tâches" : "tâche"}, continue comme ça !
        </p>
      )}
      <p>Fait par Pedro AKPAOKA</p>
    </footer>
  );
};

export default Footer;
