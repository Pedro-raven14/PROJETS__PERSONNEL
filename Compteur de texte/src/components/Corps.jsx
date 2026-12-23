import { useEffect, useRef, useState } from "react";
import { Check, Copy, Eraser, Undo2 } from "lucide-react";
import Compteurs from "./Compteurs";
import DensiteMots from "./DensiteMots";

const CLE_SAUVEGARDE = "compteur-de-texte";

const EXEMPLE = `Ce matin, le chat du voisin est entré dans la cuisine. Il a regardé le gâteau, puis il m'a regardé. Que voulait ce chat ?

J'ai caché le gâteau dans le placard. Le chat a attendu devant le placard toute la journée !`;

// Le localStorage peut être bloqué (navigation privée), d'où les try / catch
const lireSauvegarde = () => {
  try {
    return localStorage.getItem(CLE_SAUVEGARDE) || "";
  } catch {
    return "";
  }
};

const Corps = () => {
  const [texte, setTexte] = useState(lireSauvegarde);
  const [texteEfface, setTexteEfface] = useState("");
  const [avecEspaces, setAvecEspaces] = useState(true);
  const [message, setMessage] = useState("");
  const zoneTexte = useRef(null);

  // Garde le texte même si on ferme la page par erreur
  useEffect(() => {
    try {
      localStorage.setItem(CLE_SAUVEGARDE, texte);
    } catch {
      // Tant pis, l'application marche aussi sans sauvegarde
    }
  }, [texte]);

  // Le message de copie disparaît au bout de 2 secondes
  useEffect(() => {
    if (!message) return;
    const minuteur = setTimeout(() => setMessage(""), 2000);
    return () => clearTimeout(minuteur);
  }, [message]);

  const changerTexte = (nouveauTexte) => {
    setTexte(nouveauTexte);
    setTexteEfface("");
  };

  const effacer = () => {
    setTexteEfface(texte);
    setTexte("");
    zoneTexte.current.focus();
  };

  const remplir = (nouveauTexte) => {
    changerTexte(nouveauTexte);
    zoneTexte.current.focus();
  };

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(texte);
      setMessage("Copié !");
    } catch {
      // Le navigateur refuse la copie : on sélectionne le texte à la place
      zoneTexte.current.select();
      setMessage("Fais Ctrl + C");
    }
  };

  return (
    <main className="mt-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px] items-start">
        <div className="feuille">
          <label htmlFor="texte" className="sr-only">
            Ton texte
          </label>
          <textarea
            id="texte"
            ref={zoneTexte}
            className="lignes"
            value={texte}
            onChange={(e) => changerTexte(e.target.value)}
            placeholder="Commence à écrire ici…"
          />

          <div className="actions">
            {texte ? (
              <>
                <button className="bouton bouton-plein" onClick={copier}>
                  {message === "Copié !" ? <Check size={18} /> : <Copy size={18} />}
                  {message || "Copier"}
                </button>
                <button className="bouton" onClick={effacer}>
                  <Eraser size={18} />
                  Effacer
                </button>
              </>
            ) : (
              <>
                {texteEfface && (
                  <button
                    className="bouton bouton-plein"
                    onClick={() => remplir(texteEfface)}
                  >
                    <Undo2 size={18} />
                    Récupérer mon texte
                  </button>
                )}
                <button className="bouton" onClick={() => remplir(EXEMPLE)}>
                  Essayer avec un exemple
                </button>
              </>
            )}
            <span className="sr-only" role="status">
              {message}
            </span>
          </div>
        </div>

        <Compteurs
          texte={texte}
          avecEspaces={avecEspaces}
          changerEspaces={() => setAvecEspaces(!avecEspaces)}
        />
      </div>

      <p className="discret mt-3">
        Ton texte reste dans ce navigateur, il n'est envoyé nulle part.
      </p>

      <DensiteMots texte={texte} />
    </main>
  );
};

export default Corps;
