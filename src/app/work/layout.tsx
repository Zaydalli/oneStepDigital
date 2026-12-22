import Link from "next/link";
import "./portfolio.css";

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="en" className="portfolio-shell">
      <header className="p-header">
        <nav aria-label="Portfolio navigation" className="p-wrap p-nav">
          <Link href="/" aria-label="OneStep Digital home" className="p-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-wordmark-dark.webp" alt="OneStep Digital" width={900} height={280} />
          </Link>
          <div className="p-navlist">
            <Link href="/" className="p-nav-home">Home</Link>
            <Link href="/work" aria-current="page">Our work</Link>
            <Link href="/#contact" className="p-btn p-btn-blue">Let's talk <span aria-hidden="true">↗</span></Link>
          </div>
        </nav>
      </header>
      {children}
      <footer className="p-footer">
        <div className="p-wrap">
          <div className="p-footer-main">
            <div>
              <h2>Let’s discuss your next project.</h2>
              <p>Mogadishu, Somalia · Remote digital services</p>
            </div>
            <div className="p-footer-actions">
              <a href="mailto:info@onestepdigital.co" className="p-btn p-btn-blue">Email OneStep <span aria-hidden="true">↗</span></a>
              <a href="https://wa.me/252615894875" className="p-btn p-btn-outline">WhatsApp <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="p-footer-bottom">
            <Link href="/">OneStep Digital</Link>
            <Link href="/privacy-policy">Privacy</Link>
            <Link href="/terms-of-service">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
