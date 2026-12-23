import { Menu, Plus, Wallet, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const ROUTES = [
  { name: 'Tableau de bord', path: '/dashboard'    },
  { name: 'Transactions',    path: '/transactions' },
  { name: 'Catégories',      path: '/categories'   },
  { name: 'Statistiques',    path: '/statistiques' },
  { name: 'Paramètres',      path: '/parametres'   },
];

const Header = ({ onAjouter }: { onAjouter: () => void }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2.5 whitespace-nowrap">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-marque text-white">
            <Wallet className="h-5 w-5" />
          </span>
          <span className="font-bold text-slate-800 sm:text-lg">Budget Tracker</span>
        </Link>

        {/* Navigation (ordinateur) */}
        <nav className="hidden items-center gap-1 lg:flex">
          {ROUTES.map((route) => (
            <NavLink key={route.path} to={route.path}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium ${isActive ? 'bg-sky-100 text-marque-fonce' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'}`
              }>
              {route.name}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <button type="button" onClick={onAjouter} aria-label="Nouvelle transaction"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-marque px-3 text-sm font-semibold text-white shadow-sm hover:bg-marque-fonce sm:px-4">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nouvelle transaction</span>
            <span className="hidden min-[380px]:inline sm:hidden">Ajouter</span>
          </button>
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} className="btn-icone lg:hidden"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu déroulant (mobile et tablette) */}
      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-slate-100 px-4 py-3 lg:hidden">
          {ROUTES.map((route) => (
            <NavLink key={route.path} to={route.path} onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-sky-50 text-marque-fonce' : 'text-slate-600 hover:bg-slate-50'}`
              }>
              {route.name}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;
