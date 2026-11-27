import { useState } from 'react';
import OrbitImages from '../OrbitImages/OrbitImages';
import './Contact.css';

import { projects } from '../../content/project-settings';

const orbitImages = [...new Set(projects.map((p) => p.image).filter(Boolean))];
const CONTACT_MAIL = 'jonas.geiger.26@gmail.com';

const validate = ({ name, email, message }) => {
  const errors = {};
  if (!name.trim()) errors.name = 'Erforderlich';
  if (!email.trim()) errors.email = 'Erforderlich';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Ungültige E-Mail';
  if (!message.trim()) errors.message = 'Erforderlich';
  else if (message.trim().length < 10) errors.message = 'Mind. 10 Zeichen';
  return errors;
};

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const subject = encodeURIComponent(`Portfolio-Anfrage von ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
    window.location.href = `mailto:${CONTACT_MAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <section className="section contact-section" id="contact">
      <div className="contact-layout">
        <div className="contact-form-side">
          <span className="contact-kicker">[ Kontakt ]</span>
          <h2 className="contact-title">Lass uns zusammenarbeiten</h2>

          {sent ? (
            <div className="contact-done">
              <div className="contact-done-icon">✓</div>
              <h3>Fast geschafft</h3>
              <p>Dein E-Mail-Programm hat sich geöffnet. Sende die Nachricht dort ab.</p>
              <button type="button" className="contact-reset" onClick={() => setSent(false)}>Zurück zum Formular</button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="contact-row">
                <label>
                  <span>Name *</span>
                  <input type="text" value={form.name} onChange={update('name')} placeholder="Dein Name" className={errors.name ? 'has-error' : ''} />
                  {errors.name && <em>{errors.name}</em>}
                </label>
                <label>
                  <span>E-Mail *</span>
                  <input type="email" value={form.email} onChange={update('email')} placeholder="Deine E-Mail" className={errors.email ? 'has-error' : ''} />
                  {errors.email && <em>{errors.email}</em>}
                </label>
              </div>
              <label>
                <span>Nachricht *</span>
                <textarea rows="5" value={form.message} onChange={update('message')} placeholder="Erzähl mir von deinem Projekt ..." className={errors.message ? 'has-error' : ''} />
                {errors.message && <em>{errors.message}</em>}
              </label>
              <button type="submit" className="contact-submit">Nachricht senden →</button>
            </form>
          )}
        </div>

        <div className="contact-orbit-side">
          <OrbitImages images={orbitImages} altPrefix="Projekt" shape="heart" radius={500} rotation={0} itemSize={150} duration={45} />
        </div>
      </div>
    </section>
  );
};

export default Contact;
