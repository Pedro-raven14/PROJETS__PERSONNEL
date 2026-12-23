import { useMemo } from "react";
import { trouverMotsFrequents } from "../utils/analyse";

const DensiteMots = ({ texte }) => {
  const motsFrequents = useMemo(() => trouverMotsFrequents(texte), [texte]);

  if (!texte.trim()) return null;

  // Le mot le plus utilisé a une barre pleine, les autres sont comparés à lui
  const maximum = motsFrequents.length > 0 ? motsFrequents[0].nombre : 1;

  return (
    <section className="mt-10">
      <h2 className="sous-titre">Les mots les plus utilisés</h2>
      <p className="discret">
        Les petits mots (le, de, et…) ne sont pas pris en compte.
      </p>

      {motsFrequents.length === 0 ? (
        <p className="mt-4">Écris encore un peu pour voir tes mots préférés.</p>
      ) : (
        <ol className="mt-4">
          {motsFrequents.map(({ mot, nombre, pourcentage }) => (
            <li key={mot} className="ligne-mot">
              <span className="mot">{mot}</span>
              <span className="barre" aria-hidden="true">
                <span
                  className="barre-remplie"
                  style={{ width: `${(nombre / maximum) * 100}%` }}
                />
              </span>
              <span className="chiffres">
                {nombre} fois <span className="discret">({pourcentage} %)</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};

export default DensiteMots;
