import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { KorisnikService } from '../../core/services/korisnik.service';
import { RaspolozenjeService } from '../../core/services/raspolozenje.service';
import { DnevnikService } from '../../core/services/dnevnik.service';
import { SesijaService } from '../../core/services/sesija.service';
import { ZakazivanjeService } from '../../core/services/zakazivanje.service';
import { PorukaService } from '../../core/services/poruka.service';
import { AuthService } from '../../core/services/auth.service';
import { KorisnikPrikaz } from '../../core/models/klijent.model';
import { Raspolozenje } from '../../core/models/raspolozenje.model';
import { Beleska } from '../../core/models/dnevnik.model';
import { Sesija, TIPOVI_SESIJE } from '../../core/models/sesija.model';
import { Zakazivanje } from '../../core/models/zakazivanje.model';
import { Poruka } from '../../core/models/poruka.model';

const STATUS_BOJA: Record<string, string> = {
    'Na čekanju': 'status-pending',
    'Aktivno': 'status-scheduled',
    'Zakazana': 'status-scheduled',
    'Odbijeno': 'status-rejected',
    'Otkazano': 'status-cancelled',
    'Otkazana': 'status-cancelled',
    'Završeno': 'status-done',
    'Završena': 'status-done'
};

@Component({
    selector: 'app-terapeut-panel',
    standalone: true,
    imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
    templateUrl: './terapeut-panel.component.html',
    styleUrls: ['./terapeut-panel.component.scss']
})
export class TerapeutPanelComponent implements OnInit {
    tab: 'klijenti' | 'zakazivanja' | 'deljene' = 'klijenti';
    statusBoja = STATUS_BOJA;
    tipoviSesije = TIPOVI_SESIJE;

    mojTerapeutId: number | null = null;

    klijenti: KorisnikPrikaz[] = [];
    isLoadingKlijenti = true;
    izabraniKlijent: KorisnikPrikaz | null = null;

    klijentRaspolozenja: Raspolozenje[] = [];
    klijentSesije: Sesija[] = [];
    isLoadingDetalji = false;
    novaSesijaOtvorena = false;
    noviTip = this.tipoviSesije[0] as string;
    noviDatum = '';
    novoTrajanje = 50;
    isSavingSesija = false;

    poruke: Poruka[] = [];
    novaPoruka = '';

    zakazivanja: Zakazivanje[] = [];
    isLoadingZakazivanja = true;
    istorijaOtvorena = false;

    deljeneBeleske: Beleska[] = [];
    isLoadingDeljene = true;

    constructor(
        private korisnikService: KorisnikService,
        private raspolozenjeService: RaspolozenjeService,
        private dnevnikService: DnevnikService,
        private sesijaService: SesijaService,
        private zakazivanjeService: ZakazivanjeService,
        private porukaService: PorukaService,
        public authService: AuthService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.ucitajKlijente();
        this.ucitajDeljeneBeleske();

        this.korisnikService.getMojTerapeutProfil().subscribe(profil => {
            this.mojTerapeutId = profil.terapeutId;
            this.ucitajZakazivanja();
        });
    }

    postaviTab(tab: 'klijenti' | 'zakazivanja' | 'deljene'): void {
        this.tab = tab;
    }

    // --- Klijenti ---

    ucitajKlijente(): void {
        this.isLoadingKlijenti = true;
        this.korisnikService.getKlijenti().subscribe({
            next: (res) => { this.klijenti = res; this.isLoadingKlijenti = false; },
            error: () => { this.isLoadingKlijenti = false; }
        });
    }

    otvoriKlijenta(k: KorisnikPrikaz): void {
        this.izabraniKlijent = k;
        this.isLoadingDetalji = true;
        this.poruke = [];
        this.klijentSesije = [];
        this.klijentRaspolozenja = [];

        this.raspolozenjeService.getZaKlijenta(k.korisnikId).subscribe({
            next: (res) => { this.klijentRaspolozenja = res.sort((a, b) => new Date(b.datumUnosa).getTime() - new Date(a.datumUnosa).getTime()); },
            error: () => { this.klijentRaspolozenja = []; }
        });

        this.sesijaService.getMojeKaoTerapeut().subscribe({
            next: (res) => {
                this.klijentSesije = res
                    .filter(s => s.klijentId === k.korisnikId)
                    .sort((a, b) => new Date(b.datumSesije).getTime() - new Date(a.datumSesije).getTime());
                this.isLoadingDetalji = false;
            },
            error: () => { this.isLoadingDetalji = false; }
        });

        this.porukaService.getKonverzacija(k.korisnikId).subscribe({
            next: (res) => { this.poruke = res.sort((a, b) => new Date(a.datumSlanja).getTime() - new Date(b.datumSlanja).getTime()); }
        });
    }

    zatvoriKlijenta(): void {
        this.izabraniKlijent = null;
    }

    otvoriNovuSesiju(): void {
        this.noviTip = this.tipoviSesije[0];
        this.noviDatum = '';
        this.novoTrajanje = 50;
        this.novaSesijaOtvorena = true;
    }

    zatvoriNovuSesiju(): void {
        this.novaSesijaOtvorena = false;
    }

    sacuvajNovuSesiju(): void {
        if (!this.izabraniKlijent || !this.noviDatum) return;
        this.isSavingSesija = true;
        this.sesijaService.kreiraj({
            klijentId: this.izabraniKlijent.korisnikId,
            tip: this.noviTip,
            datumSesije: new Date(this.noviDatum).toISOString(),
            trajanjeSesijeMinuta: this.novoTrajanje
        }).subscribe({
            next: () => {
                this.isSavingSesija = false;
                this.novaSesijaOtvorena = false;
                this.snackBar.open('Sesija zabeležena.', 'Zatvori', { duration: 3000 });
                if (this.izabraniKlijent) this.otvoriKlijenta(this.izabraniKlijent);
            },
            error: () => {
                this.isSavingSesija = false;
                this.snackBar.open('Greška pri čuvanju sesije.', 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    sacuvajBeleske(s: Sesija): void {
        this.sesijaService.sacuvajBeleske(s.sesijaId, s.beleskeTerapeuta || '').subscribe({
            next: () => this.snackBar.open('Beleške sačuvane.', 'Zatvori', { duration: 2500 })
        });
    }

    posaljiPoruku(): void {
        const tekst = this.novaPoruka.trim();
        if (!tekst || !this.izabraniKlijent) return;
        const klijentId = this.izabraniKlijent.korisnikId;
        this.porukaService.posalji(klijentId, tekst).subscribe({
            next: () => {
                this.novaPoruka = '';
                this.porukaService.getKonverzacija(klijentId).subscribe(res => {
                    this.poruke = res.sort((a, b) => new Date(a.datumSlanja).getTime() - new Date(b.datumSlanja).getTime());
                });
            }
        });
    }

    jeMoja(p: Poruka): boolean {
        return p.posiljaocId === this.authService.getCurrentUser()?.id;
    }

    // --- Zakazivanja ---

    ucitajZakazivanja(): void {
        if (!this.mojTerapeutId) return;
        this.isLoadingZakazivanja = true;
        this.zakazivanjeService.getZaTerapeuta(this.mojTerapeutId).subscribe({
            next: (res) => {
                this.zakazivanja = res.sort((a, b) => new Date(b.datumZakazane).getTime() - new Date(a.datumZakazane).getTime());
                this.isLoadingZakazivanja = false;
            },
            error: () => { this.isLoadingZakazivanja = false; }
        });
    }

    jePredstojeca(z: Zakazivanje): boolean {
        if (z.status === 'Na čekanju') return true;
        if (z.status === 'Aktivno') return new Date(z.datumZakazane).getTime() > Date.now();
        return false;
    }

    get predstojecaZakazivanja(): Zakazivanje[] {
        return this.zakazivanja.filter(z => this.jePredstojeca(z));
    }

    get istorijaZakazivanja(): Zakazivanje[] {
        return this.zakazivanja.filter(z => !this.jePredstojeca(z));
    }

    mozePridruzitiPozivu(z: Zakazivanje): boolean {
        return z.status === 'Aktivno' && this.jePredstojeca(z);
    }

    pridruziSePozivu(z: Zakazivanje): void {
        window.open(`https://meet.jit.si/mindcare-sesija-${z.zakazivanjeSesijeId}`, '_blank', 'noopener');
    }

    promeniStatusZakazivanja(z: Zakazivanje, status: string): void {
        this.zakazivanjeService.azurirajStatus(z.zakazivanjeSesijeId, status).subscribe({
            next: () => {
                this.snackBar.open('Status ažuriran.', 'Zatvori', { duration: 2500 });
                this.ucitajZakazivanja();
            }
        });
    }

    // --- Deljene beleške ---

    ucitajDeljeneBeleske(): void {
        this.isLoadingDeljene = true;
        this.dnevnikService.getDeljeneSaMnom().subscribe({
            next: (res) => { this.deljeneBeleske = res; this.isLoadingDeljene = false; },
            error: () => { this.isLoadingDeljene = false; }
        });
    }
}
