import { useState } from 'react';
import { MessageSquare, Eye, EyeOff, Check } from 'lucide-react';
import { useAuth } from '../../Context/AuthContext';

const AVATAR_COLORS = [
  { nom: 'Violet',  hex: '#6c5ce7' },
  { nom: 'Vert',    hex: '#00b894' },
  { nom: 'Orange',  hex: '#e17055' },
  { nom: 'Bleu',    hex: '#0984e3' },
  { nom: 'Rose',    hex: '#fd79a8' },
  { nom: 'Jaune',   hex: '#fdcb6e' },
  { nom: 'Lavande', hex: '#a29bfe' },
];

const Login = () => {
  const [tab, setTab]                   = useState('login');
  const [username, setUsername]         = useState('');
  const [password, setPassword]         = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [color, setColor]               = useState(AVATAR_COLORS[0].hex);
  const [localError, setLocalError]     = useState('');

  const { login, register, loading, error, clearError } = useAuth();
  const isLogin      = tab === 'login';
  const displayError = localError || error;

  const resetError = () => { setLocalError(''); clearError(); };

  // Une fois connecté, PublicRoute (Container.jsx) redirige tout seul vers /chat
  const handleSubmit = (e) => {
    e.preventDefault();
    const pseudo = username.trim();
    if (pseudo.length < 2)   { setLocalError('Le pseudo doit contenir au moins 2 caractères.'); return; }
    if (password.length < 6) { setLocalError('Le mot de passe doit contenir au moins 6 caractères.'); return; }
    if (isLogin) login(pseudo, password);
    else register(pseudo, password, color);
  };

  return (
    <div className="w-full h-dvh flex overflow-y-auto p-4"
      style={{ background: 'radial-gradient(ellipse at 60% 40%, #2d1b69 0%, #1a1a2e 50%, #0f0f1a 100%)' }}>

      {/* m-auto centre la carte sans couper le haut sur les petits écrans */}
      <main className="m-auto w-full max-w-md rounded-2xl border border-(--color-border) bg-(--color-bg-secondary) p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-(--color-accent)"><MessageSquare size={20} /></span>
          <div>
            <p className="font-bold text-lg leading-tight">Nebula</p>
            <p className="text-xs text-(--color-text-secondary)">Chat d'équipe en temps réel</p>
          </div>
        </div>

        <div className="flex gap-1 p-1 mb-6 rounded-xl bg-(--color-bg-tertiary)">
          {[['login', 'Connexion'], ['register', 'Inscription']].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={tab === key} onClick={() => { setTab(key); resetError(); }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold ${tab === key ? 'bg-(--color-accent) text-white' : 'text-(--color-text-secondary) hover:text-white'}`}>
              {label}
            </button>
          ))}
        </div>

        <h1 className="text-2xl font-bold mb-1">{isLogin ? 'Bon retour !' : 'Rejoignez la conversation'}</h1>
        <p className="text-sm text-(--color-text-secondary) mb-6">
          {isLogin ? 'Connectez-vous avec vos identifiants.' : 'Choisissez un pseudo et une couleur pour commencer.'}
        </p>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <div>
            <label htmlFor="username" className="field-label">Pseudo</label>
            <input id="username" className="field" value={username} autoFocus autoComplete="username" autoCapitalize="none"
              maxLength={30} onChange={e => { setUsername(e.target.value); resetError(); }} />
            {!isLogin && <p className="field-hint">Lettres sans accent, chiffres, - et _</p>}
          </div>

          <div>
            <label htmlFor="password" className="field-label">Mot de passe</label>
            <div className="relative">
              <input id="password" className="field" style={{ paddingRight: 48 }} type={showPassword ? 'text' : 'password'}
                value={password} autoComplete={isLogin ? 'current-password' : 'new-password'}
                onChange={e => { setPassword(e.target.value); resetError(); }} />
              <button type="button" className="icon-btn" style={{ position: 'absolute', right: 6, top: 6 }}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {!isLogin && <p className="field-hint">6 caractères minimum</p>}
          </div>

          {!isLogin && (
            <fieldset>
              <legend className="field-label">Couleur de l'avatar</legend>
              <div className="flex justify-between max-w-80">
                {AVATAR_COLORS.map(({ nom, hex }) => (
                  <button key={hex} type="button" title={nom} aria-label={nom} aria-pressed={color === hex} onClick={() => setColor(hex)}
                    className="flex items-center justify-center w-9 h-9 rounded-full"
                    style={{ backgroundColor: hex, boxShadow: color === hex ? '0 0 0 2px #16162a, 0 0 0 4px #ffffff' : 'none' }}>
                    {color === hex && <Check size={17} strokeWidth={3} color="#12121f" />}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {displayError && <p role="alert" className="error-box">{displayError}</p>}

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: 13, fontSize: 15 }}>
            {loading ? 'Un instant...' : isLogin ? 'Se connecter' : 'Créer mon compte'}
          </button>
        </form>
      </main>
    </div>
  );
};

export default Login;
