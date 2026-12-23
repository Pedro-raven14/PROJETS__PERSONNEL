import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Footer() {
  const { currentUser } = useAuth();
  const profileLink = currentUser ? `/profil/${currentUser.username}` : "/connexion";

  return (
    <footer style={{ backgroundColor: "#111827", color: "#d1d5db", marginTop: "2rem" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "3rem 1.5rem" }}>
        <div style={{
          display: "flex", flexWrap: "wrap", justifyContent: "space-between",
          gap: "2rem"
        }}>

          {/* Logo + tagline */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <div style={{
                width: 32, height: 32, backgroundColor: "#FF6B35",
                borderRadius: "50%", display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: "1rem"
              }}>🍳</div>
              <span style={{ fontWeight: 800, color: "#FF6B35", fontSize: "1.1rem" }}>
                CookShare
              </span>
            </div>
            <p style={{ fontSize: "0.85rem", color: "#9ca3af", lineHeight: 1.6, maxWidth: "16rem" }}>
              Partagez vos meilleures recettes et découvrez les créations de passionnés du monde entier.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 style={{
              color: "white", fontWeight: 700, fontSize: "0.75rem",
              textTransform: "uppercase", letterSpacing: "0.08em",
              marginBottom: "1rem"
            }}>Navigation</h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {[
                { to: "/recettes", label: "Recettes" },
                { to: "/creer-recette", label: "Créer" },
                { to: profileLink, label: "Profil" },
              ].map(item => (
                <li key={item.to}>
                  <Link to={item.to} style={{
                    color: "#9ca3af", textDecoration: "none",
                    fontSize: "0.875rem", transition: "color 0.15s"
                  }}
                    onMouseEnter={e => e.currentTarget.style.color = "#fb923c"}
                    onMouseLeave={e => e.currentTarget.style.color = "#9ca3af"}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div style={{
          marginTop: "2.5rem", paddingTop: "1.5rem",
          borderTop: "1px solid #374151",
          textAlign: "center", fontSize: "0.825rem", color: "#6b7280"
        }}>
          © 2026 CookShare. Tous droits réservés. Fait avec ❤️ pour les gourmands.
        </div>
      </div>
    </footer>
  );
}
