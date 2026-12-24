const Header = () => {
  return (
    <header>
      <h1 className="titre">
        Compteur de texte
        {/* Le trait de feutre sous le titre, dessiné à la main */}
        <svg
          className="souligne"
          viewBox="0 0 300 12"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M3 8 C 60 2, 120 11, 180 5 S 270 3, 297 7" />
        </svg>
      </h1>
      <p className="mt-3">
        Écris ou colle ton texte, tout se compte pendant que tu tapes.
      </p>
    </header>
  );
};

export default Header;
