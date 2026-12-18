# Politicieni Corupți

Arhivă independentă, non-profit și open-source cu politicieni români implicați în dosare penale.

**Site:** [politicieni-corupti.ro](https://politicieni-corupti.ro)

## Scopul proiectului

Proiectul adună într-un singur loc informații despre politicieni români condamnați, trimiși în judecată sau cercetați penal. Fiecare fișă indică explicit stadiul juridic al persoanei — de la condamnări definitive până la cercetări în curs.

Prezumția de nevinovăție se aplică tuturor persoanelor fără condamnare definitivă.

## Ce conține

- Nume, funcție și partid
- Statusul juridic (condamnat definitiv, trimis în judecată, cercetat etc.)
- Durata pedepsei, acolo unde există condamnare
- Surse oficiale sau jurnalistice verificabile pentru fiecare caz

Județul afișat nu înseamnă automat localitatea de origine. Este o legătură geografică
relevantă public, stabilită editorial prin reguli precum funcția exercitată în județ,
circumscripția reprezentată, baza politică locală clară sau, doar ca ultimă rezervă,
originea publică.

## Surse

Fiecare persoană inclusă are cel puțin o sursă oficială verificabilă. Unde contextul o cere, sunt adăugate și surse de presă de referință pentru clarificarea evoluției procedurale.

Lista nu este exhaustivă. Verificați întotdeauna sursele originale.

## Contribuții

Dacă observați o eroare sau doriți să propuneți un caz nou, folosiți [pagina de contact](https://politicieni-corupti.ro/contact). Pentru probleme de cod puteți deschide un [Issue](https://github.com/robert-adnas/posibil-penali/issues) sau un Pull Request.

## Reverificare editorială

Reverificarea integrală a profilurilor este urmărită separat de câmpul istoric `verified_at`.
Protocolul, comenzile și regulile de audit sunt documentate în [REVERIFICATION.md](./REVERIFICATION.md).
Site-ul se poate construi din acest repo cu `npm ci` și `npm run build`, folosind setul public din
`data/public-dataset.json`.
