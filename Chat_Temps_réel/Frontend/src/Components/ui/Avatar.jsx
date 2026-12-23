/*
  Avatar : initiale sur fond coloré + pastille de statut optionnelle.
  Les styles sont inline parce que la couleur et la taille sont dynamiques.
*/

// Sur une couleur claire (jaune, rose...), l'initiale blanche est illisible
const estClaire = (hex) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 140;
};

const Avatar = ({ username = '?', color = '#6c5ce7', size = 32, status }) => (
  <span aria-hidden="true" style={{ position: 'relative', flexShrink: 0, width: size, height: size }}>
    <span
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: '100%', height: '100%', borderRadius: '50%',
        backgroundColor: color, color: estClaire(color) ? '#1a1a2e' : '#ffffff',
        fontSize: size * 0.4, fontWeight: 700, userSelect: 'none',
      }}
    >
      {username.charAt(0).toUpperCase()}
    </span>

    {status && (
      <span
        style={{
          position: 'absolute', bottom: -1, right: -1, width: 12, height: 12, borderRadius: '50%',
          backgroundColor: status === 'online' ? 'var(--color-online)' : 'var(--color-offline)',
          border: '2px solid var(--color-bg-secondary)',
        }}
      />
    )}
  </span>
);

export default Avatar;
