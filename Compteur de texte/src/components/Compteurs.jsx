import { useMemo } from "react";
import { compter } from "../utils/analyse";

const PostIt = ({ couleur, valeur, nom }) => {
  return (
    <div className={`postit ${couleur}`}>
      <p className="postit-valeur">{valeur}</p>
      <p>{nom}</p>
    </div>
  );
};

const Compteurs = ({ texte, avecEspaces, changerEspaces }) => {
  const resultat = useMemo(() => compter(texte), [texte]);

  const caracteres = avecEspaces
    ? resultat.caracteres
    : resultat.caracteresSansEspaces;

  // 12345 devient "12 345", et on ajoute un "s" à partir de 2
  const nombre = (valeur) => valeur.toLocaleString("fr-FR");
  const pluriel = (mot, valeur) => (valeur > 1 ? mot + "s" : mot);

  return (
    <section aria-label="Résultats">
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 pt-2">
        <PostIt
          couleur="jaune"
          valeur={nombre(resultat.mots)}
          nom={pluriel("mot", resultat.mots)}
        />
        <PostIt
          couleur="rose"
          valeur={nombre(caracteres)}
          nom={pluriel("caractère", caracteres)}
        />
        <PostIt
          couleur="turquoise"
          valeur={nombre(resultat.phrases)}
          nom={pluriel("phrase", resultat.phrases)}
        />
        <PostIt
          couleur="bleu"
          valeur={nombre(resultat.paragraphes)}
          nom={pluriel("paragraphe", resultat.paragraphes)}
        />
        <div className="col-span-2">
          <PostIt
            couleur="vert"
            valeur={resultat.tempsLecture}
            nom="de lecture environ"
          />
        </div>
      </div>

      <label className="case">
        <input
          type="checkbox"
          checked={avecEspaces}
          onChange={changerEspaces}
        />
        Compter aussi les espaces
      </label>
    </section>
  );
};

export default Compteurs;
