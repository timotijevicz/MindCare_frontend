import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ZakazivanjeService } from '../../core/services/zakazivanje.service';
import { PorukaService } from '../../core/services/poruka.service';
import { KorisnikService } from '../../core/services/korisnik.service';
import { Zakazivanje } from '../../core/models/zakazivanje.model';
import { Poruka } from '../../core/models/poruka.model';
import { TerapeutPrikaz } from '../../core/models/terapeut.model';
import { AuthService } from '../../core/services/auth.service';

const STATUS_BOJA: Record<string, string> = {
    'Na čekanju': 'status-pending',
    'Aktivno': 'status-scheduled',
    'Odbijeno': 'status-rejected',
    'Otkazano': 'status-cancelled',
    'Završeno': 'status-done'
};

@Component({
    selector: 'app-sesije',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatSnackBarModule
    ],
    templateUrl: './sesije.component.html',
    styleUrls: ['./sesije.component.scss']
})
export class SesijeComponent implements OnInit {
    tab: 'zakazivanja' | 'poruke' = 'zakazivanja';
    statusBoja = STATUS_BOJA;

    terapeuti: TerapeutPrikaz[] = [];

    zakazivanja: Zakazivanje[] = [];
    isLoadingZakazivanja = true;
    zakazivanjeFormOtvoren = false;
    zakazivanjeForm!: FormGroup;
    isSavingZakazivanje = false;
    istorijaOtvorena = false;

    izabraniTerapeutId: string = '';
    poruke: Poruka[] = [];
    isLoadingPoruke = false;
    novaPoruka = '';
    isSendingPoruka = false;

    constructor(
        private fb: FormBuilder,
        private zakazivanjeService: ZakazivanjeService,
        private porukaService: PorukaService,
        private korisnikService: KorisnikService,
        public authService: AuthService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.zakazivanjeForm = this.fb.group({
            terapeutId: [null, Validators.required],
            datumZakazane: ['', Validators.required],
            napomena: ['']
        });

        // Terapeut koji je postavio da nije dostupan za nove klijente i dalje treba da
        // ostane vidljiv klijentima sa kojima je već imao neki oblik kontakta — to filtriranje
        // radi backend (vidi GetTerapeutiZaKlijenta).
        this.korisnikService.getTerapeutiZaKlijenta().subscribe(res => { this.terapeuti = res; });
        this.ucitajZakazivanja();
    }

    postaviTab(tab: 'zakazivanja' | 'poruke'): void {
        this.tab = tab;
    }

    // --- Zakazivanja ---

    ucitajZakazivanja(): void {
        this.isLoadingZakazivanja = true;
        this.zakazivanjeService.getMoja().subscribe({
            next: (res) => {
                this.zakazivanja = res.sort((a, b) => new Date(b.datumZakazane).getTime() - new Date(a.datumZakazane).getTime());
                this.isLoadingZakazivanja = false;
            },
            error: () => { this.isLoadingZakazivanja = false; }
        });
    }

    otvoriNovoZakazivanje(): void {
        this.zakazivanjeForm.reset({ terapeutId: this.terapeuti[0]?.terapeutId || null, datumZakazane: '', napomena: '' });
        this.zakazivanjeFormOtvoren = true;
    }

    zatvoriZakazivanjeForm(): void {
        this.zakazivanjeFormOtvoren = false;
    }

    sacuvajZakazivanje(): void {
        if (this.zakazivanjeForm.invalid) {
            this.zakazivanjeForm.markAllAsTouched();
            return;
        }
        this.isSavingZakazivanje = true;
        const vrednost = this.zakazivanjeForm.value;
        this.zakazivanjeService.kreiraj({
            terapeutId: Number(vrednost.terapeutId),
            datumZakazane: new Date(vrednost.datumZakazane).toISOString(),
            napomena: vrednost.napomena || ''
        }).subscribe({
            next: () => {
                this.isSavingZakazivanje = false;
                this.zakazivanjeFormOtvoren = false;
                this.snackBar.open('Sesija zakazana.', 'Zatvori', { duration: 3000 });
                this.ucitajZakazivanja();
            },
            error: (err) => {
                this.isSavingZakazivanje = false;
                const poruka = err.error?.poruka || 'Greška pri zakazivanju.';
                this.snackBar.open(poruka, 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    jePredstojeca(z: Zakazivanje): boolean {
        if (z.status === 'Na čekanju') return true;
        if (z.status === 'Aktivno') return new Date(z.datumZakazane).getTime() > Date.now();
        return false;
    }

    get predstojeceZakazivanja(): Zakazivanje[] {
        return this.zakazivanja.filter(z => this.jePredstojeca(z));
    }

    get istorijaZakazivanja(): Zakazivanje[] {
        return this.zakazivanja.filter(z => !this.jePredstojeca(z));
    }

    mozeSeOtkazati(z: Zakazivanje): boolean {
        if (z.status === 'Na čekanju') return true;
        if (z.status === 'Aktivno') {
            const rokZaOtkazivanje = new Date(z.datumZakazane).getTime() - 24 * 60 * 60 * 1000;
            return Date.now() < rokZaOtkazivanje;
        }
        return false;
    }

    napomenaZaStatus(z: Zakazivanje): string | null {
        if (z.status === 'Na čekanju') return 'Čeka potvrdu terapeuta.';
        if (z.status === 'Odbijeno') return 'Terapeut je odbio ovaj termin.';
        if (z.status === 'Aktivno' && !this.jePredstojeca(z)) return 'Termin je prošao.';
        return null;
    }

    get izabraniTerapeutDetalji(): TerapeutPrikaz | undefined {
        const id = Number(this.zakazivanjeForm?.value?.terapeutId);
        return this.terapeuti.find(t => t.terapeutId === id);
    }

    mozePridruzitiPozivu(z: Zakazivanje): boolean {
        return z.status === 'Aktivno' && this.jePredstojeca(z);
    }

    pridruziSePozivu(z: Zakazivanje): void {
        window.open(`https://meet.jit.si/mindcare-sesija-${z.zakazivanjeSesijeId}`, '_blank', 'noopener');
    }

    otkaziZakazivanje(z: Zakazivanje): void {
        this.zakazivanjeService.otkazi(z.zakazivanjeSesijeId).subscribe({
            next: () => {
                this.snackBar.open('Zakazivanje otkazano.', 'Zatvori', { duration: 3000 });
                this.ucitajZakazivanja();
            }
        });
    }

    // --- Poruke ---

    izaberiTerapeuta(korisnikId: string): void {
        this.izabraniTerapeutId = korisnikId;
        if (!korisnikId) { this.poruke = []; return; }
        this.ucitajKonverzaciju();
    }

    ucitajKonverzaciju(): void {
        this.isLoadingPoruke = true;
        this.porukaService.getKonverzacija(this.izabraniTerapeutId).subscribe({
            next: (res) => {
                this.poruke = res.sort((a, b) => new Date(a.datumSlanja).getTime() - new Date(b.datumSlanja).getTime());
                this.isLoadingPoruke = false;
            },
            error: () => { this.isLoadingPoruke = false; }
        });
    }

    posaljiPoruku(): void {
        const tekst = this.novaPoruka.trim();
        if (!tekst || !this.izabraniTerapeutId) return;
        this.isSendingPoruka = true;
        this.porukaService.posalji(this.izabraniTerapeutId, tekst).subscribe({
            next: () => {
                this.novaPoruka = '';
                this.isSendingPoruka = false;
                this.ucitajKonverzaciju();
            },
            error: () => {
                this.isSendingPoruka = false;
                this.snackBar.open('Greška pri slanju poruke.', 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    jeMoja(p: Poruka): boolean {
        return p.posiljaocId === this.authService.getCurrentUser()?.id;
    }
}
