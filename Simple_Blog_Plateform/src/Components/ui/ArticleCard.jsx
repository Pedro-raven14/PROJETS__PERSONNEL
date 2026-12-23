import { Link } from "react-router-dom";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { useBlog } from "../../context/BlogContext";

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ArticleCard({ article }) {
  const { getCategoryById } = useBlog();
  const category = getCategoryById(article.categoryId);

  return (
    <article
      className="card-hover relative rounded-xl overflow-hidden flex flex-col"
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
      }}
    >
      {/* Couverture colorée avec nom de catégorie */}
      <div
        className={`relative h-36 bg-gradient-to-br ${article.coverGradient || "from-gray-700 to-gray-500"} flex items-end p-4`}
      >
        {category && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/20 text-white backdrop-blur-sm">
            {category.name}
          </span>
        )}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-24 flex items-center justify-center whitespace-nowrap text-white/20 font-black text-4xl select-none"
        >
          {category?.name || ""}
        </span>
      </div>

      {/* Corps */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        <h3
          className="font-bold text-base leading-snug line-clamp-2"
          style={{ color: "var(--color-text)" }}
        >
          {/* after:inset-0 rend toute la carte cliquable */}
          <Link to={`/article/${article.slug}`} className="after:absolute after:inset-0">
            {article.title}
          </Link>
        </h3>
        <p
          className="text-sm leading-relaxed line-clamp-2"
          style={{ color: "var(--color-text-muted)" }}
        >
          {article.excerpt}
        </p>

        {/* Méta : auteur à gauche, date et durée à côté */}
        <div
          className="mt-auto flex items-center gap-2.5 text-xs"
          style={{ color: "var(--color-text-muted)" }}
        >
          <div
            className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-white text-xs font-semibold"
            style={{ backgroundColor: "var(--color-primary)" }}
          >
            {article.authorInitials}
          </div>
          <div className="min-w-0">
            <p className="font-medium truncate" style={{ color: "var(--color-text)" }}>
              {article.author}
            </p>
            <div className="flex flex-wrap gap-x-3">
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Calendar size={12} /> {formatDate(article.date)}
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Clock size={12} /> {article.readTime} min
              </span>
            </div>
          </div>
        </div>

        {/* CTA */}
        <span
          aria-hidden="true"
          className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg text-white w-fit"
          style={{ backgroundColor: "var(--color-accent-btn)" }}
        >
          Lire l'article <ArrowRight size={14} />
        </span>
      </div>
    </article>
  );
}
