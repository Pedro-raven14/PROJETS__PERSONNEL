import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import { getRecipes } from "../../utils/api";
import RecipeCard from "../ui/RecipeCard";

const CATEGORIES = [
  { label: "Tout", emoji: "🍽️" },
  { label: "Petit-déjeuner", emoji: "🥐" },
  { label: "Déjeuner", emoji: "🥗" },
  { label: "Dîner", emoji: "🍲" },
  { label: "Dessert", emoji: "🍰" },
  { label: "Végétalien", emoji: "🌱" },
  { label: "Rapide", emoji: "⚡" },
  { label: "Italien", emoji: "🍝" },
  { label: "Asiatique", emoji: "🍜" },
  { label: "Sain", emoji: "🥦" },
];

// Petites assiettes décoratives à droite du titre
const PLATES = [
  { emoji: "🍕", color: "#FFEDD5" },
  { emoji: "🥗", color: "#D1FAE5" },
  { emoji: "🍜", color: "#FEE2E2" },
  { emoji: "🥞", color: "#EDE9FE" },
  { emoji: "🍓", color: "#CFFAFE" },
  { emoji: "🥧", color: "#FEF3C7" },
];

export default function Accueil() {
  const [activeCategory, setActiveCategory] = useState("Tout");
  const [recipes, setRecipes] = useState([]);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    // Appel API : récupère les recettes les mieux notées (filtrées ensuite par catégorie)
    getRecipes({ sortBy: "rating", limit: 50, status: "published" })
      .then((response) => {
        // L'API retourne { data: [...], total, page, ... }
        setRecipes(response.data || []);
      })
      .catch(() => setRecipes([]));
  }, []);

  function handleSubscribe(e) {
    e.preventDefault();
    if (email.trim()) setSubscribed(true);
  }

  // On filtre toutes les recettes, puis on garde les 6 mieux notées
  const filteredRecipes = (activeCategory === "Tout"
    ? recipes
    : recipes.filter((r) => {
        if (activeCategory === "Végétalien") return (r.tags || []).includes("vegan");
        if (activeCategory === "Rapide") return (r.prepTime + r.cookTime) <= 30;
        if (activeCategory === "Sain") return (r.tags || []).includes("healthy");
        // "Italien" et "Asiatique" sont des tags, pas des catégories
        if (activeCategory === "Italien") return (r.tags || []).includes("italien");
        if (activeCategory === "Asiatique")
          return (r.tags || []).some((t) => ["asiatique", "japonais", "chinois", "thaï"].includes(t));
        return r.category === activeCategory;
      })
  ).slice(0, 6);
  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section style={{
        position: "relative",
        minHeight: 480,
        display: "flex",
        alignItems: "center",
        overflow: "hidden"
      }}>
        {/* Fond et assiettes décoratives */}
        <div className="hero-bg" aria-hidden="true">
          <div className="hero-plates">
            {PLATES.map((plate) => (
              <span key={plate.emoji} style={{ backgroundColor: plate.color }}>{plate.emoji}</span>
            ))}
          </div>
        </div>

        <div style={{
          position: "relative", zIndex: 10,
          maxWidth: 1280, margin: "0 auto",
          padding: "4rem 1.5rem", width: "100%"
        }}>
          {/* Badge */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "0.5rem",
            backgroundColor: "rgba(255,255,255,0.18)",
            backdropFilter: "blur(8px)",
            color: "white", borderRadius: "9999px",
            padding: "0.4rem 1rem",
            fontSize: "0.875rem", fontWeight: 500, marginBottom: "1.5rem"
          }}>
            🍴 Des recettes maison à partager
          </div>

          <h1 style={{
            fontSize: "clamp(2rem, 5vw, 3.5rem)",
            fontWeight: 800, color: "white",
            lineHeight: 1.1, maxWidth: "40rem",
            marginBottom: "1rem",
            letterSpacing: "-0.03em"
          }}>
            Découvrez & partagez des recettes exceptionnelles
          </h1>

          <p style={{
            color: "rgba(255,255,255,0.88)",
            fontSize: "1.1rem", maxWidth: "28rem",
            marginBottom: "2rem", lineHeight: 1.55
          }}>
            Rejoignez une communauté de gourmands passionnés qui partagent leurs créations culinaires chaque jour.
          </p>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link to="/recettes" style={{
              display: "inline-flex", alignItems: "center", gap: "0.5rem",
              backgroundColor: "var(--primary-btn)", color: "white",
              padding: "0.75rem 1.5rem", borderRadius: "9999px",
              fontWeight: 700, fontSize: "0.9rem",
              textDecoration: "none",
              boxShadow: "0 4px 14px rgba(255,107,53,0.4)"
            }}>
              Explorer les recettes <ArrowRight size={17} />
            </Link>
            <Link to="/creer-recette" style={{
              display: "inline-flex", alignItems: "center", gap: "0.5rem",
              backgroundColor: "rgba(255,255,255,0.12)",
              backdropFilter: "blur(8px)",
              color: "white",
              border: "1px solid rgba(255,255,255,0.3)",
              padding: "0.75rem 1.5rem", borderRadius: "9999px",
              fontWeight: 600, fontSize: "0.9rem",
              textDecoration: "none"
            }}>
              Commencer à partager
            </Link>
          </div>
        </div>
      </section>

      {/* ── Contenu principal ──────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "2.5rem 1.5rem" }}>

        {/* Filtres catégories */}
        <div className="category-pills" style={{
          display: "flex", gap: "0.5rem",
          overflowX: "auto", padding: "0.25rem 1.5rem 0.75rem",
          margin: "0 -1.5rem 2rem"
        }}>
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.label;
            return (
              <button
                key={cat.label}
                onClick={() => setActiveCategory(cat.label)}
                aria-pressed={active}
                style={{
                  display: "inline-flex", alignItems: "center",
                  gap: "0.375rem",
                  padding: "0.5rem 1rem",
                  borderRadius: "9999px",
                  fontSize: "0.875rem", fontWeight: 500,
                  whiteSpace: "nowrap", flexShrink: 0,
                  border: active ? "none" : "1px solid #e5e7eb",
                  backgroundColor: active ? "var(--primary-btn)" : "white",
                  color: active ? "white" : "#4b5563",
                  cursor: "pointer",
                  boxShadow: active ? "0 2px 8px rgba(255,107,53,0.3)" : "none",
                  transition: "all 0.15s"
                }}
              >
                <span>{cat.emoji}</span>
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Section tendances */}
        <section>
          <div style={{
            display: "flex", alignItems: "flex-end",
            justifyContent: "space-between", gap: "1rem", marginBottom: "1.5rem"
          }}>
            <div>
              <h2 style={{
                fontSize: "1.5rem", fontWeight: 800,
                color: "#111827", marginBottom: "0.25rem"
              }}>
                Recettes tendances 🔥
              </h2>
              <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                Les créations les plus appréciées cette semaine
              </p>
            </div>
            <Link to="/recettes" style={{
              display: "inline-flex", alignItems: "center", gap: "0.25rem",
              whiteSpace: "nowrap", flexShrink: 0,
              color: "var(--primary-text)", fontSize: "0.875rem", fontWeight: 600,
              textDecoration: "none"
            }}>
              Voir tout <ChevronRight size={15} />
            </Link>
          </div>

          {filteredRecipes.length > 0 ? (
            <div className="recipe-grid" style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(320px, 100%), 1fr))",
              gap: "1.5rem"
            }}>
              {filteredRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "4rem 0", color: "#6b7280" }}>
              <div style={{ fontSize: "3.5rem", marginBottom: "0.75rem" }}>🍽️</div>
              <p style={{ fontSize: "1.1rem", fontWeight: 500 }}>
                Aucune recette dans cette catégorie
              </p>
            </div>
          )}
        </section>
      </div>

      {/* ── Newsletter ──────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 1.5rem 2rem" }}>
        <section style={{
          backgroundColor: "#1f2937",
          borderRadius: "1.5rem",
          padding: "3rem 1.5rem",
          textAlign: "center"
        }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📬</div>
          <h2 style={{
            fontSize: "clamp(1.375rem, 4vw, 1.875rem)", fontWeight: 800,
            color: "white", marginBottom: "0.75rem"
          }}>
            Recevez l'inspiration culinaire chaque semaine
          </h2>
          <p style={{
            color: "#9ca3af", marginBottom: "2rem",
            maxWidth: "28rem", margin: "0 auto 2rem",
            lineHeight: 1.55
          }}>
            Les meilleures recettes, astuces et découvertes directement dans votre boîte mail.
          </p>

          {subscribed ? (
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "0.5rem",
              backgroundColor: "rgba(16,185,129,0.15)", color: "#34d399",
              padding: "0.75rem 1.5rem", borderRadius: "9999px",
              fontWeight: 600
            }}>
              ✅ Merci ! Vous êtes inscrit(e).
            </div>
          ) : (
            <form onSubmit={handleSubscribe} style={{
              display: "flex", gap: "0.75rem",
              maxWidth: "26rem", margin: "0 auto",
              flexWrap: "wrap", justifyContent: "center"
            }}>
              <input
                type="email"
                placeholder="votre@email.com"
                aria-label="Votre adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  flex: 1, minWidth: "14rem",
                  padding: "0.75rem 1.125rem",
                  borderRadius: "9999px",
                  backgroundColor: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  color: "white",
                  fontSize: "0.875rem",
                  fontFamily: "Inter, sans-serif",
                  outline: "none"
                }}
              />
              <button type="submit" style={{
                backgroundColor: "var(--primary-btn)",
                color: "white",
                padding: "0.75rem 1.5rem",
                borderRadius: "9999px",
                fontWeight: 700, fontSize: "0.875rem",
                border: "none", cursor: "pointer",
                whiteSpace: "nowrap"
              }}>
                S'abonner
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
