import CONFIG from "../site.config";

// Menu and footer for the extra pages (Gallery, Policies)
export default function SubPage({ children }) {
  return (
    <>
      <nav>
        <div className="wrap">
          <b><a href="/" style={{ color: "var(--ink)", textDecoration: "none" }}>{CONFIG.name}</a></b>
          <a href="/">Home</a><a href="/gallery">Gallery</a><a href="/#book">Book</a><a href="/policies">Policies</a>
        </div>
      </nav>
      {children}
      <footer className="band">
        <div className="wrap">
          <span>{CONFIG.name}</span>
          <span>{CONFIG.email}{CONFIG.phone ? " · " + CONFIG.phone : ""}</span>
          <span><a href="/gallery">Gallery</a> · <a href="/policies#safety">Safety</a> · <a href="/policies#terms">Terms</a> · <a href="/policies#privacy">Privacy</a></span>
        </div>
      </footer>
    </>
  );
}
