import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { KorisnikService } from '../../../core/services/korisnik.service';
import { KorisnikPrikaz } from '../../../core/models/klijent.model';
import { TerapeutPrikaz } from '../../../core/models/terapeut.model';

@Component({
    selector: 'app-admin-korisnici',
    standalone: true,
    imports: [CommonModule, FormsModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
    templateUrl: './admin-korisnici.component.html',
    styleUrls: ['./admin-korisnici.component.scss']
})
export class AdminKorisniciComponent implements OnInit {
    tab: 'klijenti' | 'terapeuti' = 'klijenti';
    pretraga = '';

    klijenti: KorisnikPrikaz[] = [];
    isLoadingKlijenti = true;

    terapeuti: TerapeutPrikaz[] = [];
    isLoadingTerapeuti = true;

    constructor(private korisnikService: KorisnikService, private snackBar: MatSnackBar) { }

    ngOnInit(): void {
        this.korisnikService.getKlijenti().subscribe({
            next: (res) => {
                this.klijenti = res.sort((a, b) => new Date(b.datumKreiranja).getTime() - new Date(a.datumKreiranja).getTime());
                this.isLoadingKlijenti = false;
            },
            error: () => { this.isLoadingKlijenti = false; }
        });

        this.korisnikService.getSviTerapeuti().subscribe({
            next: (res) => {
                this.terapeuti = res.sort((a, b) => new Date(b.datumRegistracije).getTime() - new Date(a.datumRegistracije).getTime());
                this.isLoadingTerapeuti = false;
            },
            error: () => { this.isLoadingTerapeuti = false; }
        });
    }

    postaviTab(tab: 'klijenti' | 'terapeuti'): void {
        this.tab = tab;
    }

    get filtriraniKlijenti(): KorisnikPrikaz[] {
        const upit = this.pretraga.trim().toLowerCase();
        if (!upit) return this.klijenti;
        return this.klijenti.filter(k =>
            `${k.ime} ${k.prezime}`.toLowerCase().includes(upit) ||
            k.email.toLowerCase().includes(upit)
        );
    }

    get filtriraniTerapeuti(): TerapeutPrikaz[] {
        const upit = this.pretraga.trim().toLowerCase();
        if (!upit) return this.terapeuti;
        return this.terapeuti.filter(t =>
            `${t.ime} ${t.prezime}`.toLowerCase().includes(upit) ||
            t.email.toLowerCase().includes(upit)
        );
    }

    promeniAktivnost(klijent: KorisnikPrikaz): void {
        const noviStatus = !klijent.aktivnaNalog;
        this.korisnikService.postaviAktivnost(klijent.korisnikId, noviStatus).subscribe({
            next: (res) => {
                klijent.aktivnaNalog = res.aktivan;
                this.snackBar.open(res.poruka, 'Zatvori', { duration: 3000 });
            },
            error: (err) => {
                const poruka = err.error?.poruka || 'Greška pri promeni statusa naloga.';
                this.snackBar.open(poruka, 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }
}
