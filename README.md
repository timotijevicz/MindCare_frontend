# 🧠 MindCare — Frontend

**MindCare** je web aplikacija za praćenje mentalnog zdravlja koja klijentima i terapeutima daje jedan siguran prostor za praćenje raspoloženja, vođenje dnevnika misli i ostvarivanje kontakta tokom terapijskog procesa.

Ovo je Angular frontend aplikacije. Backend (ASP.NET Core API) živi u zasebnom repozitorijumu: **[MindCare_backend](https://github.com/timotijevicz/MindCare_backend)**.

🔗 **Live demo:** [mindcaree.up.railway.app](https://mindcaree.up.railway.app)

![Angular](https://img.shields.io/badge/Angular-19-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Angular Material](https://img.shields.io/badge/Angular_Material-19-757575?logo=angular&logoColor=white)

---

## ✨ Funkcionalnosti

**Za klijente**
- 📊 **Praćenje raspoloženja** — dnevni unos ocene, emotikona, kvaliteta sna/ishrane/aktivnosti, uzroka stresa i afirmacija
- 📈 **Analitika napretka** — grafikon raspoloženja kroz vreme, obrazac po danima u nedelji, najčešće teme dnevnika, izvoz izveštaja za deljenje sa terapeutom
- 📝 **Dnevnik misli** — privatne beleške po kategorijama, sa mogućnošću deljenja odabrane beleške sa terapeutom
- 💬 **Komunikacija sa terapeutom** — šifrovane poruke, zakazivanje i upravljanje terminima, video pozivi preko Jitsi Meet integracije
- 🎯 **Ciljevi i navike** — postavljanje ciljeva sa koracima i habit tracker za redovne navike
- 🧘 **Vežbe disanja** — vođene tehnike (kutijasto disanje, 4-7-8) sa animiranim vizuelnim vodičem
- 🔔 **Podsetnici i podrška** — dnevni podsetnici, motivacione poruke, SOS kontakt, žive obavesti unutar aplikacije dok je otvorena
- 📚 **Edukativna biblioteka** — članci, video i audio sadržaj o mentalnom zdravlju
- 🔒 **Privatnost** — politika privatnosti, brisanje naloga i ličnih podataka na zahtev (GDPR-stilizovano pravo na brisanje)

**Za terapeute**
- Pregled klijenata, njihovog raspoloženja i deljenih beleški iz dnevnika
- Upravljanje zakazivanjima (prihvatanje, odbijanje, završavanje termina)
- Uređivanje profesionalnog profila (zvanje, licenca, cena, dostupnost) koji klijenti vide pri zakazivanju

**Za administratore**
- Pregled i pretraga korisnika i terapeuta, aktivacija/deaktivacija naloga
- Upravljanje edukativnim sadržajem i recenzijama korisnika

---

## 🛠️ Tehnologije

| | |
|---|---|
| Framework | Angular 19 (standalone komponente, novi `@angular/build` builder) |
| Jezik | TypeScript |
| UI | Angular Material + Tailwind CSS 4 |
| State/HTTP | RxJS, Angular `HttpClient` |
| Autentifikacija | JWT (čuva se lokalno, šalje kroz `Authorization` header) |

---

## 🚀 Pokretanje lokalno

**Preduslovi:** Node.js 20+, i pokrenut [backend](https://github.com/timotijevicz/MindCare_backend) (lokalno ili hostovan).

```bash
npm install
npm start
```

Aplikacija je dostupna na `http://localhost:4200`. Development server automatski prosleđuje `/api/*` pozive ka `http://localhost:5044` (vidi `proxy.conf.json`) — backend mora da radi na tom portu za lokalni razvoj.

### Environment konfiguracija

API URL se čita iz `src/environments/`:

- `environment.ts` — lokalni razvoj, prazan `apiUrl` (koristi se proxy iznad)
- `environment.prod.ts` — production build, sadrži pun URL hostovanog backend-a; menja se **pre** `ng build --configuration production` ako se backend URL promeni

### Docker

```bash
docker build -t mindcare-frontend .
docker run -p 8080:8080 mindcare-frontend
```

Slika je multi-stage build (Node → Nginx) i servira gotov Angular build kao statičke fajlove. Port se čita iz `PORT` environment varijable (podrazumevano `8080`) — pogodno za hosting platforme kao Railway.

---

## 📁 Struktura projekta

```
src/app/
├── core/            # servisi, modeli, guard-ovi, interceptori (deljena logika)
├── features/        # stranice aplikacije, jedna po funkcionalnoj celini
├── shared/          # deljene komponente (header, footer, dobrodošlica...)
└── environments/    # apiUrl konfiguracija po okruženju
```

---

## 🔗 Povezani repozitorijum

Backend (ASP.NET Core 8 + PostgreSQL): **[MindCare_backend](https://github.com/timotijevicz/MindCare_backend)**
