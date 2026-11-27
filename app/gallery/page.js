import fs from "fs";
import path from "path";
import CONFIG from "../../site.config";
import SubPage from "../../components/SubPage";

export const metadata = { title: `Gallery | ${CONFIG.name}` };

// Shows every photo or video in the public/gallery folder.
// To add one: upload it into public/gallery on GitHub. Vercel puts it live automatically.
function galleryFiles() {
  const dir = path.join(process.cwd(), "public", "gallery");
  try {
    return fs.readdirSync(dir)
      .filter((f) => /\.(jpe?g|png|webp|gif|mp4|webm|mov)$/i.test(f))
      .sort((a, b) => b.localeCompare(a)); // newest first if you name them by date, e.g. 2026-12-05-party.jpg
  } catch {
    return [];
  }
}

export default function Gallery() {
  const files = galleryFiles();
  return (
    <SubPage>
      <section className="band">
        <div className="wrap">
          <h1 style={{ fontSize: "clamp(40px, 7vw, 72px)" }}>Gallery</h1>
          <p className="lede">The lights, the speakers and the dance floor from real {CONFIG.name} parties.</p>
          {files.length ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", gap: 14 }}>
              {files.map((f) => {
                const src = "/gallery/" + encodeURIComponent(f);
                const video = /\.(mp4|webm|mov)$/i.test(f);
                return (
                  <div key={f} className="card" style={{ padding: 0, overflow: "hidden", aspectRatio: "4 / 3" }}>
                    {video ? (
                      <video src={src} controls muted playsInline preload="metadata" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt={`${CONFIG.name} party`} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card" style={{ textAlign: "center", padding: "48px 18px" }}>
              <h3>Photos coming soon</h3>
              <p style={{ color: "var(--mute)", margin: "8px 0 18px" }}>Pictures from the first parties will be here shortly.</p>
              <a className="btn" href="/#book">Book a party</a>
            </div>
          )}
        </div>
      </section>
    </SubPage>
  );
}
