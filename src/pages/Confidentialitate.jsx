import { Link } from 'react-router-dom';
import { PageLayout } from '../components/PageLayout';
import { useSEO } from '../hooks/useSEO';

const CONTACT_EMAIL = 'politicienicoruptiro@gmail.com';

export function Confidentialitate() {
  useSEO({
    title: 'Politică de Confidențialitate | Politicieni Corupți',
    description: 'Cum folosește proiectul stocarea locală, ce date prelucrează la contact și cum puteți cere o corecție sau exercita un drept GDPR.',
  });
  return (
    <PageLayout title="Politică de Confidențialitate" kicker="GDPR & date personale">
      <p className="page-intro-note">
        Actualizată în decembrie 2026
      </p>

      <Section title="Cookie-uri și preferințe">
        <p>
          Puteți consulta arhiva fără cont. Aplicația nu setează cookie-uri și nu folosește servicii
          de analiză a traficului. Fonturile sunt încărcate de pe același domeniu ca site-ul.
        </p>
        <p>
          Când schimbați tema sau modul de afișare, închideți nota informativă sau salvați o căutare,
          browserul reține alegerea prin <strong>localStorage</strong>. Aceste preferințe rămân pe
          dispozitiv. Puteți elimina căutările salvate din listă și reseta toate preferințele prin
          ștergerea datelor site-ului din setările browserului.
        </p>
      </Section>

      <Section title="Găzduire prin GitHub Pages">
        <p>
          GitHub Pages găzduiește site-ul. La accesarea unei pagini, GitHub înregistrează și păstrează
          adresa IP a vizitatorului în scop de securitate. Datele tehnice de găzduire sunt gestionate
          de GitHub. Furnizorul descrie păstrarea datelor și transferurile internaționale în propria
          politică de confidențialitate.
        </p>
        <p>
          Termenii căutării pot apărea în adresa paginii. Dacă deschideți, reîncărcați sau distribuiți
          un astfel de link, adresa poate include termenii căutați.
        </p>
        <p>
          <a
            href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
            target="_blank"
            rel="noopener noreferrer"
            className="legal-inline-link"
          >
            Politica de confidențialitate GitHub
          </a>
        </p>
      </Section>

      <Section title="Mesaje trimise proiectului">
        <p>
          Pagina de contact pregătește mesajul în aplicația dvs. de e-mail. Când îl trimiteți,
          administratorul primește adresa expeditorului și informațiile incluse în mesaj. Le folosește
          pentru a răspunde, a verifica sesizările și a soluționa cererile de corectare sau eliminare.
        </p>
        <p>
          Mesajele sunt prelucrate în interesul legitim al administrării proiectului și, pentru
          cererile privind drepturile GDPR, în măsura necesară îndeplinirii obligațiilor legale.
          Corespondența se păstrează cât este necesar pentru a soluționa cererea și a documenta
          răspunsul sau o eventuală contestație.
        </p>
        <p>
          Căsuța de contact folosește Gmail. Citiți detalii despre prelucrarea și transferurile de
          date în{' '}
          <a href="https://policies.google.com/privacy?hl=ro" target="_blank" rel="noopener noreferrer" className="legal-inline-link">
            politica de confidențialitate Google
          </a>.
        </p>
      </Section>

      <Section title="Date despre politicieni (baza de date)">
        <p>
          Baza de date conține informații despre persoane publice — politicieni care au deținut
          funcții elective sau numite în România. Aceste date:
        </p>
        <ul>
          <li>Se referă exclusiv la exercitarea funcțiilor publice, nu la viața privată</li>
          <li>Provin din surse publice (dosare judecătorești, comunicate oficiale, presă)</li>
          <li>Sunt prelucrate în temeiul interesului public și al dreptului la liberă exprimare (Art. 85 GDPR, Legea 190/2018)</li>
        </ul>
        <p>
          Consultați <Link to="/aviz-legal" className="legal-inline-link">Avizul legal</Link> pentru
          detalii complete despre baza juridică a prelucrării.
        </p>
      </Section>

      <Section title="Operatorul de date">
        <p>
          Operatorul de date cu caracter personal al proiectului este <strong>Robert Sanda</strong>,
          contactabil la{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="legal-inline-link">{CONTACT_EMAIL}</a>.
        </p>
      </Section>

      <Section title="Durata de păstrare a datelor">
        <p>
          Datele despre politicieni sunt păstrate atât timp cât rămân de interes public și
          sunt documentate prin surse verificabile. Informațiile pot fi actualizate, corectate
          sau eliminate în urma unei solicitări justificate sau atunci când nu mai sunt
          susținute de surse credibile.
        </p>
      </Section>

      <Section title="Drepturile dvs. (GDPR)">
        <p>
          Dacă proiectul prelucrează datele dvs. personale, puteți exercita, după caz, drepturile
          de mai jos.
        </p>
        <ul>
          <li><strong>Dreptul de acces (Art. 15)</strong> — să solicitați o confirmare că datele dvs. sunt prelucrate și o copie a acestora</li>
          <li><strong>Dreptul la rectificare (Art. 16)</strong> — să solicitați corectarea datelor inexacte</li>
          <li><strong>Dreptul la ștergere (Art. 17)</strong> — să solicitați eliminarea datelor, sub rezerva bazei legale de prelucrare</li>
          <li><strong>Dreptul la opoziție (Art. 21)</strong> — să vă opuneți prelucrării, invocând situația particulară</li>
          <li><strong>Dreptul la restricționarea prelucrării (Art. 18)</strong> — să solicitați limitarea prelucrării pe durata analizei unei contestații</li>
        </ul>
        <p>
          Exercitați aceste drepturi prin{' '}
          <Link to="/contact" className="legal-inline-link">pagina de Contact</Link>. Termenul
          obișnuit de răspuns pentru cererile GDPR este de <strong>o lună</strong> de la primire.
        </p>
        <p>
          Dacă considerați că drepturile dvs. nu au fost respectate, aveți dreptul să depuneți
          o plângere la <strong>Autoritatea Națională de Supraveghere a Prelucrării Datelor cu
          Caracter Personal (ANSPDCP)</strong>{' '}
          <a href="https://www.dataprotection.ro" target="_blank" rel="noopener noreferrer" className="legal-inline-link">
            (dataprotection.ro)
          </a>.
        </p>
      </Section>

      <Section title="Contact pentru probleme de confidențialitate">
        <p>
          Pentru orice solicitare legată de date cu caracter personal, scrieți la:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="legal-inline-link">{CONTACT_EMAIL}</a>
        </p>
      </Section>

      <div className="method-footer-links">
        <Link to="/aviz-legal" className="method-footer-link">Aviz legal →</Link>
        <Link to="/contact" className="method-footer-link">Exercitați un drept GDPR →</Link>
      </div>
    </PageLayout>
  );
}

function Section({ title, children }) {
  return (
    <section className="page-section">
      <h2 className="page-section-title">{title}</h2>
      <div className="page-section-body">{children}</div>
    </section>
  );
}
