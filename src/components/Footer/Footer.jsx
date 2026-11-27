import './Footer.css';

const Footer = ({ onImpressum, onDatenschutz, wordmark = 'FOOTER' }) => (
  <footer className="site-footer">
    <div className="site-footer-divider" />
    <div className="site-footer-glow" />

    <div className="site-footer-inner">
      <p className="site-footer-wordmark" aria-hidden="true">
        <span>{wordmark}</span>
      </p>

      <div className="site-footer-row">
        <ul className="site-footer-links">
          <li><button type="button" onClick={onImpressum}>Impressum</button></li>
          <li><button type="button" onClick={onDatenschutz}>Datenschutz</button></li>
          <li><a href="#">LinkedIn</a></li>
          <li><a href="#">GitHub</a></li>
          <li><a href="#">Instagram</a></li>
        </ul>
        <span className="site-footer-copy">© {new Date().getFullYear()} — Jonas</span>
      </div>
    </div>
  </footer>
);

export default Footer;
