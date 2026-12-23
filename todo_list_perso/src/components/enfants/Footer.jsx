import React from "react";

const Footer = ({ completetask }) => {
  if (completetask > 0) {
    return (
      <footer className="text-center mt-5">
        Avec moi tu as éliminé {completetask} tâche{completetask > 1 ? 's' : ''}
      </footer>
    );
  }

  return <footer className="text-center mt-5">By Pedro AKPAOKA !</footer>;
};

export default Footer;
