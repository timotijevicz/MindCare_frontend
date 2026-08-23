import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PodsetnikService } from '../../core/services/podsetnik.service';
import { SOSKontaktService } from '../../core/services/sos-kontakt.service';
import { KreirajPodsetnik, Podsetnik, TIPOVI_PODSETNIKA } from '../../core/models/podsetnik.model';
import { SOSKontakt } from '../../core/models/sos-kontakt.model';

const IKONE_TIPA: Record<string, string> = {
    'Raspoloženje': 'mood',
    'Dnevnik': 'edit_note',
    'Meditacija': 'self_improvement',
    'Disanje': 'air',
    'Sesija': 'event'
};

@Component({
    selector: 'app-podrska',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatSlideToggleModule,
        MatProgressSpinnerModule,
        MatSnackBarModule
    ],
    templateUrl: './podrska.component.html',
    styleUrls: ['./podrska.component.scss']
})
export class PodrskaComponent implements OnInit {
    tab: 'podsetnici' | 'sos' = 'podsetnici';
    tipovi = TIPOVI_PODSETNIKA;
    ikoneTipa = IKONE_TIPA;

    motivacionaPoruka = '';

    podsetnici: Podsetnik[] = [];
    isLoadingPodsetnici = true;
    podsetnikFormOtvoren = false;
    podsetnikForm!: FormGroup;
    isSavingPodsetnik = false;

    kontakti: SOSKontakt[] = [];
    isLoadingKontakti = true;
    kontaktFormOtvoren = false;
    kontaktForm!: FormGroup;
    isSavingKontakt = false;

    constructor(
        private fb: FormBuilder,
        private podsetnikService: PodsetnikService,
        private sosService: SOSKontaktService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.podsetnikForm = this.fb.group({
            tip: [this.tipovi[0], Validators.required],
            tekst: ['', Validators.required],
            vremePodsetnika: ['09:00', Validators.required],
            aktivan: [true]
        });

        this.kontaktForm = this.fb.group({
            imeKontakta: ['', Validators.required],
            telefon: ['', Validators.required],
            email: [''],
            napomena: ['']
        });

        this.podsetnikService.getMotivacionaPoruka().subscribe({
            next: (res) => { this.motivacionaPoruka = res.poruka; }
        });

        this.ucitajPodsetnike();
        this.ucitajKontakte();
    }

    postaviTab(tab: 'podsetnici' | 'sos'): void {
        this.tab = tab;
    }

    // --- Podsetnici ---

    ucitajPodsetnike(): void {
        this.isLoadingPodsetnici = true;
        this.podsetnikService.getMoji().subscribe({
            next: (res) => { this.podsetnici = res; this.isLoadingPodsetnici = false; },
            error: () => { this.isLoadingPodsetnici = false; }
        });
    }

    otvoriNoviPodsetnik(): void {
        this.podsetnikForm.reset({ tip: this.tipovi[0], tekst: '', vremePodsetnika: '09:00', aktivan: true });
        this.podsetnikFormOtvoren = true;
    }

    zatvoriPodsetnikForm(): void {
        this.podsetnikFormOtvoren = false;
    }

    sacuvajPodsetnik(): void {
        if (this.podsetnikForm.invalid) {
            this.podsetnikForm.markAllAsTouched();
            return;
        }
        this.isSavingPodsetnik = true;
        const dto: KreirajPodsetnik = this.podsetnikForm.value;
        this.podsetnikService.kreiraj(dto).subscribe({
            next: () => {
                this.isSavingPodsetnik = false;
                this.podsetnikFormOtvoren = false;
                this.snackBar.open('Podsetnik sačuvan.', 'Zatvori', { duration: 3000 });
                this.ucitajPodsetnike();
            },
            error: () => {
                this.isSavingPodsetnik = false;
                this.snackBar.open('Greška pri čuvanju podsetnika.', 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    promeniAktivnost(p: Podsetnik): void {
        const zahtev = p.aktivan ? this.podsetnikService.deaktiviraj(p.podsetnikId) : this.podsetnikService.aktiviraj(p.podsetnikId);
        zahtev.subscribe({ next: () => this.ucitajPodsetnike() });
    }

    obrisiPodsetnik(p: Podsetnik): void {
        this.podsetnikService.obrisi(p.podsetnikId).subscribe({
            next: () => {
                this.snackBar.open('Podsetnik obrisan.', 'Zatvori', { duration: 3000 });
                this.ucitajPodsetnike();
            }
        });
    }

    // --- SOS kontakti ---

    ucitajKontakte(): void {
        this.isLoadingKontakti = true;
        this.sosService.getMoji().subscribe({
            next: (res) => { this.kontakti = res; this.isLoadingKontakti = false; },
            error: () => { this.isLoadingKontakti = false; }
        });
    }

    otvoriNoviKontakt(): void {
        this.kontaktForm.reset({ imeKontakta: '', telefon: '', email: '', napomena: '' });
        this.kontaktFormOtvoren = true;
    }

    zatvoriKontaktForm(): void {
        this.kontaktFormOtvoren = false;
    }

    sacuvajKontakt(): void {
        if (this.kontaktForm.invalid) {
            this.kontaktForm.markAllAsTouched();
            return;
        }
        this.isSavingKontakt = true;
        this.sosService.kreiraj(this.kontaktForm.value).subscribe({
            next: () => {
                this.isSavingKontakt = false;
                this.kontaktFormOtvoren = false;
                this.snackBar.open('SOS kontakt sačuvan.', 'Zatvori', { duration: 3000 });
                this.ucitajKontakte();
            },
            error: () => {
                this.isSavingKontakt = false;
                this.snackBar.open('Greška pri čuvanju kontakta.', 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    obrisiKontakt(k: SOSKontakt): void {
        this.sosService.obrisi(k.sosKontaktId).subscribe({
            next: () => {
                this.snackBar.open('Kontakt obrisan.', 'Zatvori', { duration: 3000 });
                this.ucitajKontakte();
            }
        });
    }

    get prviAktivniKontakt(): SOSKontakt | null {
        return this.kontakti.find(k => k.aktivan) || this.kontakti[0] || null;
    }
}
