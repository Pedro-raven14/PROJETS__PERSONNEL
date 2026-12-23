/* Petites fonctions d'affichage des messages */

export const formatHeure = (date) =>
  new Date(date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

export const formatJour = (date) => {
  const jour = new Date(date);
  const hier = new Date();
  hier.setDate(hier.getDate() - 1);

  if (jour.toDateString() === new Date().toDateString()) return "Aujourd'hui";
  if (jour.toDateString() === hier.toDateString()) return 'Hier';
  return jour.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

/*
  Transforme **gras**, *italique*, `code` et les liens en éléments React.
  On découpe le texte au lieu d'utiliser dangerouslySetInnerHTML :
  un message ne peut donc jamais injecter de HTML dans la page.
*/
const MOTIF = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`|https?:\/\/[^\s]+)/g;

export const formatTexte = (texte) =>
  texte.split(MOTIF).map((bout, i) => {
    if (/^\*\*[^*\n]+\*\*$/.test(bout)) return <strong key={i}>{bout.slice(2, -2)}</strong>;
    if (/^\*[^*\n]+\*$/.test(bout))     return <em key={i}>{bout.slice(1, -1)}</em>;
    if (/^`[^`\n]+`$/.test(bout))       return <code key={i}>{bout.slice(1, -1)}</code>;
    if (/^https?:\/\//.test(bout))      return <a key={i} href={bout} target="_blank" rel="noopener noreferrer">{bout}</a>;
    return bout;
  });
