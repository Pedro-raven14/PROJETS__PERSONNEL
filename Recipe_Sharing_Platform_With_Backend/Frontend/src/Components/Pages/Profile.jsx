import { useState, useEffect } from "react";
import { useParams, useSearchParams, Link, useNavigate } from "react-router-dom";
import { Edit2, Plus, Trash2, Heart, BookOpen, Settings, UserPlus } from "lucide-react";
import {
  getUserByUsernameApi,
  getRecipesByUser,
  getMyFavorites,
  deleteRecipe,
  uploadImage,
} from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../ui/Toast";
import RecipeCard from "../ui/RecipeCard";

const TABS = [
  { id: "recipes",       label: "Mes recettes",  icon: <BookOpen size={15} /> },
  { id: "favorites",     label: "Favoris",        icon: <Heart size={15} /> },
  { id: "abonnements",   label: "Abonnements",    icon: <UserPlus size={15} /> },
  { id: "settings",      label: "Paramètres",     icon: <Settings size={15} /> },
];

export default function Profile() {
  const { username } = useParams();
  const { currentUser, updateProfile } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [profileUser, setProfileUser] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [settingsForm, setSettingsForm] = useState({ fullName: "", bio: "", avatar: null });

  const isOwn = currentUser?.username === username;

  // L'onglet est dans l'URL (?tab=favorites) : le lien "Mes favoris" ouvre le bon onglet
  const [searchParams, setSearchParams] = useSearchParams();
  const tabs = isOwn ? TABS : TABS.filter(t => t.id !== "settings" && t.id !== "favorites");
  const activeTab = tabs.some(t => t.id === searchParams.get("tab")) ? searchParams.get("tab") : "recipes";
  const setActiveTab = (tab) => setSearchParams({ tab }, { replace: true });

  useEffect(() => {
    // Charger le profil public depuis l'API
    getUserByUsernameApi(username)
      .then((user) => {
        setProfileUser(user);
        // Charger les recettes de cet utilisateur
        return getRecipesByUser(user.id);
      })
      .then((recipeList) => {
        setRecipes(recipeList);
      })
      .catch(() => navigate("/"));

    // Si c'est le profil de l'utilisateur connecté, charger aussi ses favoris
    if (isOwn && currentUser) {
      setSettingsForm({
        fullName: currentUser.fullName || "",
        bio: currentUser.bio || "",
        avatar: currentUser.avatar || null,
      });
      getMyFavorites().then(setFavorites).catch(() => {});
    }
  }, [username, currentUser, isOwn, navigate]);

  async function handleDeleteRecipe(rid) {
    if (!window.confirm("Supprimer cette recette ?")) return;
    try {
      await deleteRecipe(rid);
      setRecipes(p => p.filter(r => r.id !== rid));
      addToast("Recette supprimée.");
    } catch {
      addToast("Erreur lors de la suppression", "error");
    }
  }

  function handleAvatarChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { addToast("Max 2 Mo.", "error"); return; }
    // Prévisualisation locale immédiate
    const reader = new FileReader();
    reader.onload = ev => setSettingsForm(p => ({ ...p, avatar: ev.target.result, _avatarFile: file }));
    reader.readAsDataURL(file);
    // La photo se valide dans l'onglet Paramètres
    setActiveTab("settings");
    addToast("Cliquez sur « Sauvegarder » pour garder cette photo.", "info");
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    try {
      let avatarUrl = settingsForm.avatar;

      // Si un nouveau fichier a été sélectionné, l'uploader d'abord
      if (settingsForm._avatarFile) {
        const result = await uploadImage(settingsForm._avatarFile);
        avatarUrl = result.url;
      }

      await updateProfile({
        fullName: settingsForm.fullName.trim(),
        bio: settingsForm.bio.trim(),
        avatar: avatarUrl,
      });
      setProfileUser(p => ({
        ...p,
        fullName: settingsForm.fullName,
        bio: settingsForm.bio,
        avatar: avatarUrl,
      }));
      addToast("Profil mis à jour !");
    } catch (err) {
      addToast(err.response?.data?.message || err.message || "Erreur", "error");
    }
  }

  if (!profileUser) return null;

  const published = recipes.filter(r => r.status === "published");
  // Les brouillons ne sont visibles que par leur auteur
  const drafts    = isOwn ? recipes.filter(r => r.status === "draft") : [];
  const visibleRecipes = [...drafts, ...published];

  return (
    <div style={{ backgroundColor: "#f9fafb" }}>

      {/* ── Bannière dégradée ─────────────────────────────────── */}
      <div style={{
        height: 160,
        background: "linear-gradient(135deg, #fb923c 0%, #f97316 30%, #22c55e 100%)",
      }} />

      {/* ── Card profil ───────────────────────────────────────── */}
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 1.5rem" }}>
        <div style={{
          backgroundColor: "white",
          borderRadius: "1.25rem",
          boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
          padding: "1.5rem 2rem",
          marginTop: -60,
          display: "flex",
          alignItems: "center",
          gap: "1.5rem",
          flexWrap: "wrap",
          position: "relative",
          zIndex: 10,
        }} className="profile-card-header">
          {/* Avatar */}
          <div style={{ position: "relative", flexShrink: 0 }}>
            <div style={{
              width: 80, height: 80, borderRadius: "50%",
              backgroundColor: "#FF6B35",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "2rem",
              border: "3px solid white",
              boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
              overflow: "hidden",
            }}>
              {profileUser.avatar ? (
                <img src={profileUser.avatar} alt={profileUser.fullName}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <span style={{ color: "white", fontSize: "2rem" }}>👨‍🍳</span>
              )}
            </div>
            {isOwn && (
              <label style={{
                position: "absolute", bottom: 0, right: 0,
                width: 30, height: 30,
                backgroundColor: "#FF6B35", borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", border: "2px solid white",
              }}>
                <Edit2 size={13} color="white" aria-label="Changer la photo" />
                <input type="file" accept="image/*"
                  onChange={handleAvatarChange} style={{ display: "none" }} />
              </label>
            )}
          </div>

          {/* Infos */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 style={{
              fontSize: "1.5rem", fontWeight: 800,
              color: "#111827", marginBottom: "0.15rem"
            }}>
              {profileUser.fullName}
            </h1>
            <p style={{ fontSize: "0.875rem", color: "#6b7280", marginBottom: "0.5rem" }}>
              @{profileUser.username}
            </p>
            {profileUser.bio && (
              <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                {profileUser.bio}
              </p>
            )}

            {/* Stats */}
            <div className="profile-stats" style={{ display: "flex", gap: "1.5rem", marginTop: "0.875rem" }}>
              {[
                { value: published.length, label: "Recettes" },
                { value: "1,2K", label: "Abonnés" },
                { value: "89", label: "Abonnements" },
              ].map(stat => (
                <div key={stat.label}>
                  <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "#111827" }}>
                    {stat.value}
                  </span>
                  <span style={{
                    display: "block", fontSize: "0.75rem",
                    color: "#6b7280", marginTop: "0.1rem"
                  }}>
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Boutons */}
          <div className="profile-actions" style={{ display: "flex", gap: "0.625rem", flexShrink: 0 }}>
            {isOwn ? (
              <button onClick={() => setActiveTab("settings")} style={{
                display: "inline-flex", alignItems: "center", gap: "0.375rem",
                border: "1px solid #e5e7eb", borderRadius: "9999px",
                padding: "0.5rem 1.125rem", fontSize: "0.875rem", fontWeight: 500,
                background: "white", cursor: "pointer", color: "#374151",
              }}>
                <Edit2 size={13} /> Modifier
              </button>
            ) : (
              <button onClick={() => addToast("Les abonnements arrivent bientôt.", "info")} style={{
                display: "inline-flex", alignItems: "center", gap: "0.375rem",
                backgroundColor: "var(--primary-btn)", color: "white",
                border: "none", borderRadius: "9999px",
                padding: "0.5rem 1.25rem", fontSize: "0.875rem", fontWeight: 600,
                cursor: "pointer",
              }}>
                Suivre
              </button>
            )}
          </div>
        </div>

        {/* ── Onglets ───────────────────────────────────────────── */}
        <div className="profile-tabs" style={{
          display: "flex", gap: 0,
          borderBottom: "2px solid #e5e7eb",
          marginTop: "1.5rem", marginBottom: "1.5rem",
        }}>
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              display: "inline-flex", alignItems: "center", gap: "0.375rem",
              padding: "0.75rem 1.25rem",
              fontSize: "0.9rem", fontWeight: activeTab === tab.id ? 700 : 500,
              background: "none", border: "none", cursor: "pointer",
              borderBottom: activeTab === tab.id ? "2px solid #FF6B35" : "2px solid transparent",
              marginBottom: -2,
              color: activeTab === tab.id ? "var(--primary-text)" : "#6b7280",
              transition: "color 0.15s",
              whiteSpace: "nowrap",
            }}>
              {tab.id === "recipes" && !isOwn ? "Recettes" : tab.label}
            </button>
          ))}
        </div>

        {/* ── Contenu onglets ───────────────────────────────────── */}

        {/* Mes recettes */}
        {activeTab === "recipes" && (
          <div style={{ paddingBottom: "3rem" }}>
            <div style={{
              display: "flex", alignItems: "center",
              justifyContent: "space-between", marginBottom: "1.25rem"
            }}>
              <span style={{ fontWeight: 600, color: "#374151" }}>
                {published.length} recette{published.length !== 1 ? "s" : ""}
                {drafts.length > 0 && (
                  <span style={{ marginLeft: "0.5rem", color: "#6b7280", fontSize: "0.85rem" }}>
                    + {drafts.length} brouillon{drafts.length !== 1 ? "s" : ""}
                  </span>
                )}
              </span>
              {isOwn && (
                <Link to="/creer-recette" style={{
                  display: "inline-flex", alignItems: "center", gap: "0.375rem",
                  backgroundColor: "var(--primary-btn)", color: "white",
                  padding: "0.5rem 1rem", borderRadius: "9999px",
                  fontSize: "0.875rem", fontWeight: 600, textDecoration: "none",
                }}>
                  <Plus size={15} /> Nouvelle recette
                </Link>
              )}
            </div>

            {visibleRecipes.length === 0 ? (
              <EmptyState emoji="🍽️" title="Aucune recette pour l'instant"
                subtitle={isOwn ? "Créez votre première recette !" : "Revenez bientôt !"}
                cta={isOwn ? { to: "/creer-recette", label: "Créer une recette" } : null} />
            ) : (
              <div className="recipe-grid" style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(min(260px, 100%), 1fr))",
                gap: "1.25rem",
              }}>
                {visibleRecipes.map(recipe => (
                  <div key={recipe.id} style={{ position: "relative" }}>
                    <RecipeCard recipe={recipe} onFavoriteChange={() => {}} />
                    {recipe.status === "draft" && (
                      <div style={{
                        position: "absolute", top: "0.75rem", left: "0.75rem",
                        backgroundColor: "#1f2937", color: "white",
                        fontSize: "0.7rem", fontWeight: 600,
                        padding: "0.2rem 0.625rem", borderRadius: "9999px",
                      }}>Brouillon</div>
                    )}
                    {isOwn && (
                      <div style={{
                        position: "absolute", top: 144, right: "0.75rem",
                        display: "flex", gap: "0.375rem",
                      }}>
                        <Link to={`/modifier-recette/${recipe.id}`} aria-label="Modifier la recette"
                          onClick={e => e.stopPropagation()}
                          style={{
                            width: 36, height: 36, backgroundColor: "white",
                            borderRadius: "50%", border: "1px solid #e5e7eb",
                            display: "flex", alignItems: "center",
                            justifyContent: "center", textDecoration: "none",
                            boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
                          }}>
                          <Edit2 size={15} color="#ea580c" />
                        </Link>
                        <button onClick={e => { e.stopPropagation(); handleDeleteRecipe(recipe.id); }} aria-label="Supprimer la recette" style={{
                          width: 36, height: 36, backgroundColor: "white",
                          borderRadius: "50%", border: "1px solid #e5e7eb",
                          display: "flex", alignItems: "center",
                          justifyContent: "center", cursor: "pointer",
                          boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
                        }}>
                          <Trash2 size={15} color="#dc2626" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Favoris */}
        {activeTab === "favorites" && isOwn && (
          <div style={{ paddingBottom: "3rem" }}>
            <p style={{ fontWeight: 600, color: "#374151", marginBottom: "1.25rem" }}>
              {favorites.length} favori{favorites.length !== 1 ? "s" : ""}
            </p>
            {favorites.length === 0 ? (
              <EmptyState emoji="❤️" title="Aucun favori"
                subtitle="Explorez et sauvegardez vos recettes préférées !"
                cta={{ to: "/recettes", label: "Explorer" }} />
            ) : (
              <div className="recipe-grid" style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(min(260px, 100%), 1fr))",
                gap: "1.25rem",
              }}>
                {favorites.map(recipe => (
                  <RecipeCard key={recipe.id} recipe={recipe}
                    onFavoriteChange={() => getMyFavorites().then(setFavorites)} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Abonnements */}
        {activeTab === "abonnements" && (
          <div style={{ paddingBottom: "3rem" }}>
            <EmptyState emoji="👥" title="Abonnements"
              subtitle="Cette fonctionnalité sera disponible prochainement." />
          </div>
        )}

        {/* Paramètres */}
        {activeTab === "settings" && isOwn && (
          <form onSubmit={handleSaveSettings} style={{
            maxWidth: 480, paddingBottom: "3rem",
            display: "flex", flexDirection: "column", gap: "1.25rem",
          }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#111827" }}>
              Modifier le profil
            </h2>

            {/* Photo */}
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{
                width: 64, height: 64, borderRadius: "50%",
                backgroundColor: "#FF6B35", overflow: "hidden",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {settingsForm.avatar ? (
                  <img src={settingsForm.avatar} alt=""
                    style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <span style={{ fontSize: "1.75rem" }}>👨‍🍳</span>
                )}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                <label style={{ fontSize: "0.875rem", color: "var(--primary-text)", fontWeight: 600, cursor: "pointer" }}>
                  Changer la photo
                  <input type="file" accept="image/*"
                    onChange={handleAvatarChange} style={{ display: "none" }} />
                </label>
                {settingsForm.avatar && (
                  <button type="button"
                    onClick={() => setSettingsForm(p => ({ ...p, avatar: null }))}
                    style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: "#6b7280", fontSize: "0.8rem", textAlign: "left", padding: 0,
                    }}>
                    Supprimer
                  </button>
                )}
              </div>
            </div>

            {[
              { label: "Nom complet", field: "fullName", type: "text" },
              { label: "Bio", field: "bio", type: "textarea" },
            ].map(({ label, field, type }) => (
              <div key={field} style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                <label htmlFor={field} style={{ fontSize: "0.875rem", fontWeight: 500, color: "#374151" }}>
                  {label}
                </label>
                {type === "textarea" ? (
                  <textarea id={field} value={settingsForm[field]}
                    onChange={e => setSettingsForm(p => ({ ...p, [field]: e.target.value }))}
                    rows={3}
                    style={{
                      padding: "0.625rem 1rem", border: "1px solid #e5e7eb",
                      borderRadius: "0.75rem", fontSize: "0.875rem",
                      fontFamily: "Inter, sans-serif", outline: "none",
                      resize: "none", color: "#1f2937",
                    }} />
                ) : (
                  <input id={field} type={type} value={settingsForm[field]}
                    onChange={e => setSettingsForm(p => ({ ...p, [field]: e.target.value }))}
                    style={{
                      padding: "0.625rem 1rem", border: "1px solid #e5e7eb",
                      borderRadius: "0.75rem", fontSize: "0.875rem",
                      fontFamily: "Inter, sans-serif", outline: "none", color: "#1f2937",
                    }} />
                )}
              </div>
            ))}

            <button type="submit" style={{
              alignSelf: "flex-start",
              backgroundColor: "var(--primary-btn)", color: "white",
              padding: "0.625rem 2rem", borderRadius: "9999px",
              fontSize: "0.875rem", fontWeight: 700, border: "none", cursor: "pointer",
              boxShadow: "0 4px 12px rgba(255,107,53,0.25)",
            }}>
              Sauvegarder
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function EmptyState({ emoji, title, subtitle, cta }) {
  return (
    <div style={{ textAlign: "center", padding: "4rem 0" }}>
      <div style={{ fontSize: "3.5rem", marginBottom: "0.75rem" }}>{emoji}</div>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#374151", marginBottom: "0.375rem" }}>
        {title}
      </h3>
      <p style={{ fontSize: "0.875rem", color: "#6b7280", marginBottom: "1rem" }}>{subtitle}</p>
      {cta && (
        <Link to={cta.to} style={{
          display: "inline-block", backgroundColor: "var(--primary-btn)", color: "white",
          padding: "0.625rem 1.5rem", borderRadius: "9999px",
          fontSize: "0.875rem", fontWeight: 600, textDecoration: "none",
        }}>
          {cta.label}
        </Link>
      )}
    </div>
  );
}
