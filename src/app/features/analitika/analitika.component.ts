import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RaspolozenjeService } from '../../core/services/raspolozenje.service';
import { DnevnikService } from '../../core/services/dnevnik.service';
import { AuthService } from '../../core/services/auth.service';
import { Raspolozenje, StatistikaRaspolozenja } from '../../core/models/raspolozenje.model';
import { Beleska } from '../../core/models/dnevnik.model';

interface DnevniPodatak {
    datum: Date;
    prosek: number;
}

interface DanUNedelji {
    naziv: string;
    prosek: number;
    brojUnosa: number;
}

const NAZIVI_DANA = ['Nedelja', 'Ponedeljak', 'Utorak', 'Sreda', 'Četvrtak', 'Petak', 'Subota'];

@Component({
    selector: 'app-analitika',
    standalone: true,
    imports: [CommonModule, MatProgressSpinnerModule, MatButtonModule, MatIconModule],
    templateUrl: './analitika.component.html',
    styleUrls: ['./analitika.component.scss']
})
export class AnalitikaComponent implements OnInit {
    isLoading = true;
    period = 30;
    statistika: StatistikaRaspolozenja | null = null;
    dnevniPodaci: DnevniPodatak[] = [];
    poDanuUNedelji: DanUNedelji[] = [];
    kategorijeBroj: { naziv: string; broj: number }[] = [];
    najboljiDan: DnevniPodatak | null = null;
    najgoriDan: DnevniPodatak | null = null;
    uzrociStresa: { naziv: string; broj: number }[] = [];
    pozitivniDogadjaji: { naziv: string; broj: number }[] = [];
    isExporting = false;

    constructor(
        private raspolozenjeService: RaspolozenjeService,
        private dnevnikService: DnevnikService,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.ucitaj();
        this.ucitajKategorije();
        this.ucitajUzrokeIAfirmacije();
    }

    promeniPeriod(period: number): void {
        this.period = period;
        this.ucitaj();
    }

    private ucitaj(): void {
        this.isLoading = true;
        this.raspolozenjeService.getStatistika(this.period).subscribe({
            next: (res) => {
                this.statistika = res;
                this.obradiDnevnePodatke(res);
                this.isLoading = false;
            },
            error: () => { this.isLoading = false; }
        });
    }

    private obradiDnevnePodatke(res: StatistikaRaspolozenja): void {
        this.dnevniPodaci = Object.entries(res.statistikaPoDanima || {})
            .map(([datum, prosek]) => ({ datum: this.parsirajDatum(datum), prosek: prosek as number }))
            .sort((a, b) => a.datum.getTime() - b.datum.getTime());

        const saUnosima = this.dnevniPodaci.filter(d => d.prosek > 0);
        this.najboljiDan = saUnosima.length ? saUnosima.reduce((a, b) => (b.prosek > a.prosek ? b : a)) : null;
        this.najgoriDan = saUnosima.length ? saUnosima.reduce((a, b) => (b.prosek < a.prosek ? b : a)) : null;

        const grupePoDanu = new Map<number, { zbir: number; broj: number }>();
        for (const d of saUnosima) {
            const dan = d.datum.getDay();
            const trenutno = grupePoDanu.get(dan) || { zbir: 0, broj: 0 };
            trenutno.zbir += d.prosek;
            trenutno.broj += 1;
            grupePoDanu.set(dan, trenutno);
        }

        this.poDanuUNedelji = NAZIVI_DANA.map((naziv, indeks) => {
            const podatak = grupePoDanu.get(indeks);
            return {
                naziv,
                prosek: podatak ? podatak.zbir / podatak.broj : 0,
                brojUnosa: podatak ? podatak.broj : 0
            };
        }).filter(d => d.brojUnosa > 0);
    }

    private ucitajKategorije(): void {
        this.dnevnikService.getMoje().subscribe({
            next: (beleske: Beleska[]) => {
                const brojac = new Map<string, number>();
                for (const b of beleske) {
                    brojac.set(b.kategorija, (brojac.get(b.kategorija) || 0) + 1);
                }
                this.kategorijeBroj = Array.from(brojac.entries())
                    .map(([naziv, broj]) => ({ naziv, broj }))
                    .sort((a, b) => b.broj - a.broj);
            }
        });
    }

    private ucitajUzrokeIAfirmacije(): void {
        this.raspolozenjeService.getMoja().subscribe({
            next: (unosi) => {
                this.uzrociStresa = this.grupisiTekstualnaPolja(unosi.map(u => u.uzrociStresa));
                this.pozitivniDogadjaji = this.grupisiTekstualnaPolja(unosi.map(u => u.afirmacija));
            }
        });
    }

    private grupisiTekstualnaPolja(vrednosti: (string | null | undefined)[]): { naziv: string; broj: number }[] {
        const brojac = new Map<string, number>();
        for (const vrednost of vrednosti) {
            if (!vrednost) continue;
            for (const deo of vrednost.split(/[,;.]/)) {
                const ociscen = deo.trim();
                if (ociscen.length < 2) continue;
                const kljuc = ociscen.toLowerCase();
                brojac.set(kljuc, (brojac.get(kljuc) || 0) + 1);
            }
        }
        return Array.from(brojac.entries())
            .filter(([, broj]) => broj > 1)
            .map(([naziv, broj]) => ({ naziv, broj }))
            .sort((a, b) => b.broj - a.broj)
            .slice(0, 6);
    }

    get maxUzrokBroj(): number {
        return Math.max(1, ...this.uzrociStresa.map(u => u.broj));
    }

    get maxPozitivanBroj(): number {
        return Math.max(1, ...this.pozitivniDogadjaji.map(p => p.broj));
    }

    private parsirajDatum(datum: string): Date {
        const [dan, mesec, godina] = datum.split('.').map(Number);
        return new Date(godina, mesec - 1, dan);
    }

    get maxKategorijaBroj(): number {
        return Math.max(1, ...this.kategorijeBroj.map(k => k.broj));
    }

    izvezuIzvestaj(): void {
        this.isExporting = true;
        const granica = new Date();
        granica.setDate(granica.getDate() - this.period);

        forkJoin([this.raspolozenjeService.getMoja(), this.dnevnikService.getMoje()]).subscribe({
            next: ([unosi, beleske]) => {
                const unosiUPeriodu = unosi
                    .filter(u => this.parsirajDatumUnosa(u.datumUnosa) >= granica)
                    .sort((a, b) => this.parsirajDatumUnosa(b.datumUnosa).getTime() - this.parsirajDatumUnosa(a.datumUnosa).getTime());

                const beleskeUPeriodu = beleske
                    .filter(b => new Date(b.datumKreiranja) >= granica)
                    .sort((a, b) => new Date(b.datumKreiranja).getTime() - new Date(a.datumKreiranja).getTime());

                this.otvoriIzvestaj(unosiUPeriodu, beleskeUPeriodu);
                this.isExporting = false;
            },
            error: () => { this.isExporting = false; }
        });
    }

    private parsirajDatumUnosa(datum: string): Date {
        return new Date(datum);
    }

    private escapeHtml(tekst: string): string {
        const div = document.createElement('div');
        div.textContent = tekst || '';
        return div.innerHTML;
    }

    private otvoriIzvestaj(unosi: Raspolozenje[], beleske: Beleska[]): void {
        const ime = this.authService.getCurrentUser()?.fullName || 'Korisnik';
        const danas = new Date().toLocaleDateString('sr-RS');
        const periodOpis = `poslednjih ${this.period} dana`;

        const redoviRaspolozenja = unosi.map(u => `
            <tr>
                <td>${new Date(u.datumUnosa).toLocaleDateString('sr-RS')}</td>
                <td>${u.emotikon || ''} ${u.ocenaRaspolozenja}/10</td>
                <td>${this.escapeHtml(u.opis)}</td>
                <td>${this.escapeHtml(u.uzrociStresa)}</td>
                <td>San ${u.kvalitetSna}/10 · Ishrana ${u.kvalitetIshrane}/10 · Aktivnost ${u.nivoFizickeAktivnosti}/10</td>
            </tr>`).join('');

        const redoviDnevnika = beleske.map(b => `
            <div class="beleska">
                <div class="beleska-vrh">
                    <span class="tag">${this.escapeHtml(b.kategorija)}</span>
                    <span class="beleska-datum">${new Date(b.datumKreiranja).toLocaleDateString('sr-RS')}</span>
                </div>
                <h4>${this.escapeHtml(b.naslov)}</h4>
                <p>${this.escapeHtml(b.sadrzaj)}</p>
            </div>`).join('');

        const html = `
<!DOCTYPE html>
<html lang="sr">
<head>
<meta charset="UTF-8">
<title>MindCare — izveštaj o napretku</title>
<style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, 'Segoe UI', Roboto, Arial, sans-serif; color: #2D3436; margin: 0; padding: 36px 44px; }
    .zaglavlje { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #6C5CE7; padding-bottom: 16px; margin-bottom: 24px; }
    .zaglavlje h1 { font-size: 22px; margin: 0 0 4px; color: #6C5CE7; }
    .zaglavlje p { margin: 0; font-size: 13px; color: #6b6b6b; }
    .meta { text-align: right; font-size: 12.5px; color: #6b6b6b; }
    .stat-red { display: flex; gap: 28px; margin-bottom: 28px; }
    .stat { }
    .stat .broj { font-size: 22px; font-weight: 700; color: #6C5CE7; display: block; }
    .stat .naziv { font-size: 12px; color: #6b6b6b; }
    h2 { font-size: 16px; border-left: 4px solid #6C5CE7; padding-left: 10px; margin: 30px 0 14px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { text-align: left; background: #F1F1F8; padding: 8px 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.03em; color: #6b6b6b; }
    td { padding: 8px 10px; border-bottom: 1px solid #F0F0F5; vertical-align: top; }
    .beleska { border: 1px solid #F0F0F5; border-radius: 8px; padding: 12px 14px; margin-bottom: 10px; page-break-inside: avoid; }
    .beleska-vrh { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    .tag { background: #EDE9FE; color: #6C5CE7; font-size: 10.5px; font-weight: 700; text-transform: uppercase; padding: 2px 8px; border-radius: 100px; }
    .beleska-datum { font-size: 11px; color: #999; }
    .beleska h4 { margin: 0 0 4px; font-size: 13.5px; }
    .beleska p { margin: 0; font-size: 12.5px; line-height: 1.5; color: #4A4A4A; }
    .prazno { color: #999; font-size: 12.5px; font-style: italic; }
    .napomena { margin-top: 36px; padding-top: 12px; border-top: 1px solid #F0F0F5; font-size: 11px; color: #999; }
    @media print { body { padding: 20px 28px; } }
</style>
</head>
<body>
    <div class="zaglavlje">
        <div>
            <h1>Izveštaj o napretku</h1>
            <p>MindCare — praćenje raspoloženja i dnevnik misli</p>
        </div>
        <div class="meta">
            <div>${this.escapeHtml(ime)}</div>
            <div>Period: ${periodOpis}</div>
            <div>Generisano: ${danas}</div>
        </div>
    </div>

    <div class="stat-red">
        <div class="stat"><span class="broj">${this.statistika?.prosecnaOcena?.toFixed(1) ?? '—'}</span><span class="naziv">prosečna ocena raspoloženja</span></div>
        <div class="stat"><span class="broj">${unosi.length}</span><span class="naziv">unosa raspoloženja</span></div>
        <div class="stat"><span class="broj">${beleske.length}</span><span class="naziv">beleški u dnevniku</span></div>
    </div>

    <h2>Istorija raspoloženja</h2>
    ${unosi.length ? `
    <table>
        <thead><tr><th>Datum</th><th>Ocena</th><th>Opis</th><th>Uzroci stresa</th><th>San / ishrana / aktivnost</th></tr></thead>
        <tbody>${redoviRaspolozenja}</tbody>
    </table>` : '<p class="prazno">Nema unosa raspoloženja u ovom periodu.</p>'}

    <h2>Dnevnik misli</h2>
    ${beleske.length ? redoviDnevnika : '<p class="prazno">Nema beleški u dnevniku u ovom periodu.</p>'}

    <div class="napomena">Ovaj izveštaj sadrži lične podatke i namenjen je isključivo za tvoju upotrebu, npr. za deljenje sa terapeutom pre sesije.</div>
</body>
</html>`;

        const prozor = window.open('', '_blank');
        if (!prozor) return;
        prozor.document.open();
        prozor.document.write(html);
        prozor.document.close();
        prozor.onload = () => prozor.print();
    }
}
