import { IconeGitHub } from "../ui/IconesSociales";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="border-t"
      style={{
        borderColor: "var(--color-border)",
        backgroundColor: "var(--color-surface)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Copyright */}
          <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
            © {year} MyBlog — Fait par Pedro AKPAOKA.
          </p>

          {/* Liens */}
          <div className="flex items-center gap-1 sm:-mr-3">
            <a
              href="https://github.com/Pedro-raven14"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="p-3 rounded-lg hover:bg-[var(--color-bg)] transition-colors"
              style={{ color: "var(--color-text-muted)" }}
            >
              <IconeGitHub size={18} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
