import { useState } from 'react';
import { useBudget } from '../../context/BudgetContext';
import { CATEGORIES } from '../../data/categories';
import { ecrireDate, symboleDevise } from '../../utils/formatters';
import Modal from './Modal';

const MONTANT_MAX = 99999999; // limite de la colonne en base de données

/* Formulaire d'ajout, ou de modification si "transaction" est fournie */
const TransactionModal = ({ transaction = null, onClose }) => {
  const { ajouterTransaction, modifierTransaction, preferences, notifier } = useBudget();
  const [form, setForm] = useState(() => ({
    type:        transaction?.type        ?? 'depense',
    categorie:   transaction?.categorie   ?? 'alimentation',
    description: transaction?.description ?? '',
    montant:     transaction?.montant     ?? '',
    date:        transaction?.date.slice(0, 10) ?? ecrireDate(new Date()),
    note:        transaction?.note        ?? '',
    statut:      transaction?.statut      ?? 'paye',
  }));
  const [errors, setErrors]   = useState({});
  const [enCours, setEnCours] = useState(false); // évite le double envoi

  const changer = (champ) => (e) => {
    setForm((f) => ({ ...f, [champ]: e.target.value }));
    setErrors((err) => ({ ...err, [champ]: undefined }));
  };

  const changerType = (type) =>
    setForm((f) => (f.type === type ? f : { ...f, type, categorie: CATEGORIES.find((c) => c.type === type).id }));

  const valider = () => {
    const e = {};
    const montant = Number(form.montant);
    if (!(montant > 0))             e.montant = 'Entrez un montant supérieur à 0';
    else if (montant > MONTANT_MAX) e.montant = 'Ce montant est trop grand';
    if (!form.description.trim())   e.description = 'La description est requise';
    if (!form.date)                 e.date = 'La date est requise';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trouvees = valider();
    if (Object.keys(trouvees).length > 0) {
      setErrors(trouvees);
      document.getElementById(`tx-${Object.keys(trouvees)[0]}`).focus();
      return;
    }

    const donnees = { ...form, description: form.description.trim(), montant: Number(form.montant) };
    setEnCours(true);
    try {
      if (transaction) await modifierTransaction(transaction.id, donnees);
      else await ajouterTransaction(donnees);
      notifier(transaction ? 'Transaction modifiée' : 'Transaction ajoutée');
      onClose();
    } catch (err) {
      setErrors({ api: err.message || 'Une erreur est survenue' });
      setEnCours(false);
    }
  };

  return (
    <Modal titre={transaction ? 'Modifier la transaction' : 'Nouvelle transaction'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Type */}
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label="Type">
          {[['depense', 'Dépense', 'bg-red-600'], ['revenu', 'Revenu', 'bg-emerald-700']].map(([type, label, fond]) => (
            <button key={type} type="button" aria-pressed={form.type === type} onClick={() => changerType(type)}
              className={`rounded-lg py-2 text-sm font-semibold ${form.type === type ? `${fond} text-white shadow` : 'text-slate-600 hover:text-slate-800'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Montant + Date */}
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
          <Champ id="tx-montant" label="Montant" erreur={errors.montant}>
            <div className="relative">
              <input id="tx-montant" type="number" inputMode="decimal" min="0.01" step="0.01" placeholder="0" autoFocus
                value={form.montant} onChange={changer('montant')} className="champ pr-14" />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                {symboleDevise(preferences.devise)}
              </span>
            </div>
          </Champ>
          <Champ id="tx-date" label="Date" erreur={errors.date}>
            <input id="tx-date" type="date" value={form.date} onChange={changer('date')} className="champ" />
          </Champ>
        </div>

        <Champ id="tx-description" label="Description" erreur={errors.description}>
          <input id="tx-description" type="text" placeholder="Ex : Courses du mois" maxLength={255}
            value={form.description} onChange={changer('description')} className="champ" />
        </Champ>

        {/* Catégorie + Statut */}
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
          <Champ id="tx-categorie" label="Catégorie">
            <select id="tx-categorie" value={form.categorie} onChange={changer('categorie')} className="champ">
              {CATEGORIES.filter((c) => c.type === form.type).map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </Champ>
          <Champ id="tx-statut" label="Statut">
            <select id="tx-statut" value={form.statut} onChange={changer('statut')} className="champ">
              <option value="paye">{form.type === 'revenu' ? 'Reçu' : 'Payé'}</option>
              <option value="en_attente">En attente</option>
            </select>
          </Champ>
        </div>

        <Champ id="tx-note" label="Note (optionnelle)">
          <textarea id="tx-note" rows={2} value={form.note} onChange={changer('note')} className="champ resize-none" />
        </Champ>

        {errors.api && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{errors.api}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn btn-secondaire">Annuler</button>
          <button type="submit" disabled={enCours} className="btn btn-principal">
            {enCours ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

const Champ = ({ id, label, erreur, children }) => (
  <div>
    <label htmlFor={id} className="etiquette">{label}</label>
    {children}
    {erreur && <p role="alert" className="erreur">{erreur}</p>}
  </div>
);

export default TransactionModal;
