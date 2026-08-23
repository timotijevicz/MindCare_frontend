import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CiljService } from '../../core/services/cilj.service';
import { NavikaService } from '../../core/services/navika.service';
import { Cilj, KATEGORIJE_CILJA } from '../../core/models/cilj.model';
import { KATEGORIJE_NAVIKE, Navika, UCESTALOSTI_NAVIKE } from '../../core/models/navika.model';

@Component({
    selector: 'app-ciljevi',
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
    templateUrl: './ciljevi.component.html',
    styleUrls: ['./ciljevi.component.scss']
})
export class CiljeviComponent implements OnInit {
    tab: 'ciljevi' | 'navike' = 'ciljevi';
    kategorijeCilja = KATEGORIJE_CILJA;
    kategorijeNavike = KATEGORIJE_NAVIKE;
    ucestalosti = UCESTALOSTI_NAVIKE;

    ciljevi: Cilj[] = [];
    navike: Navika[] = [];
    isLoadingCiljevi = true;
    isLoadingNavike = true;

    ciljFormOtvoren = false;
    ciljForm!: FormGroup;
    isSavingCilj = false;
    noviKorakTekst: Record<number, string> = {};

    navikaFormOtvoren = false;
    navikaForm!: FormGroup;
    isSavingNavika = false;

    constructor(
        private fb: FormBuilder,
        private ciljService: CiljService,
        private navikaService: NavikaService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.ciljForm = this.fb.group({
            nazivCilja: ['', Validators.required],
            opis: [''],
            kategorija: [this.kategorijeCilja[0], Validators.required],
            datumZavrsetka: ['']
        });

        this.navikaForm = this.fb.group({
            nazivNavike: ['', Validators.required],
            opis: [''],
            kategorija: [this.kategorijeNavike[0], Validators.required],
            ucestalost: [this.ucestalosti[0], Validators.required]
        });

        this.ucitajCiljeve();
        this.ucitajNavike();
    }

    postaviTab(tab: 'ciljevi' | 'navike'): void {
        this.tab = tab;
    }

    // --- Ciljevi ---

    ucitajCiljeve(): void {
        this.isLoadingCiljevi = true;
        this.ciljService.getMoji().subscribe({
            next: (res) => { this.ciljevi = res; this.isLoadingCiljevi = false; },
            error: () => { this.isLoadingCiljevi = false; }
        });
    }

    otvoriNoviCilj(): void {
        this.ciljForm.reset({ nazivCilja: '', opis: '', kategorija: this.kategorijeCilja[0], datumZavrsetka: '' });
        this.ciljFormOtvoren = true;
    }

    zatvoriCiljForm(): void {
        this.ciljFormOtvoren = false;
    }

    sacuvajCilj(): void {
        if (this.ciljForm.invalid) {
            this.ciljForm.markAllAsTouched();
            return;
        }
        this.isSavingCilj = true;
        const vrednost = this.ciljForm.value;
        this.ciljService.kreiraj({
            ...vrednost,
            datumZavrsetka: vrednost.datumZavrsetka || null
        }).subscribe({
            next: () => {
                this.isSavingCilj = false;
                this.ciljFormOtvoren = false;
                this.snackBar.open('Cilj sačuvan.', 'Zatvori', { duration: 3000 });
                this.ucitajCiljeve();
            },
            error: () => {
                this.isSavingCilj = false;
                this.snackBar.open('Greška pri čuvanju cilja.', 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    dodajKorak(cilj: Cilj): void {
        const tekst = (this.noviKorakTekst[cilj.ciljId] || '').trim();
        if (!tekst) return;
        this.ciljService.dodajKorak(cilj.ciljId, tekst).subscribe({
            next: () => {
                this.noviKorakTekst[cilj.ciljId] = '';
                this.ucitajCiljeve();
            }
        });
    }

    promeniKorak(korak: { korakId: number; zavrsen: boolean }): void {
        const zahtev = korak.zavrsen
            ? this.ciljService.ponistiKorak(korak.korakId)
            : this.ciljService.zavrsiKorak(korak.korakId);

        zahtev.subscribe({
            next: () => this.ucitajCiljeve()
        });
    }

    obrisiCilj(cilj: Cilj): void {
        this.ciljService.obrisi(cilj.ciljId).subscribe({
            next: () => {
                this.snackBar.open('Cilj obrisan.', 'Zatvori', { duration: 3000 });
                this.ucitajCiljeve();
            }
        });
    }

    // --- Navike ---

    ucitajNavike(): void {
        this.isLoadingNavike = true;
        this.navikaService.getMoje().subscribe({
            next: (res) => {
                this.navike = res;
                this.isLoadingNavike = false;
                res.forEach(n => {
                    this.navikaService.getStatistika(n.navikaId).subscribe(s => {
                        n.procenatIspunjavanja = s.procenatIspunjavanja;
                    });
                });
            },
            error: () => { this.isLoadingNavike = false; }
        });
    }

    otvoriNovuNaviku(): void {
        this.navikaForm.reset({ nazivNavike: '', opis: '', kategorija: this.kategorijeNavike[0], ucestalost: this.ucestalosti[0] });
        this.navikaFormOtvoren = true;
    }

    zatvoriNavikaForm(): void {
        this.navikaFormOtvoren = false;
    }

    sacuvajNaviku(): void {
        if (this.navikaForm.invalid) {
            this.navikaForm.markAllAsTouched();
            return;
        }
        this.isSavingNavika = true;
        this.navikaService.kreiraj(this.navikaForm.value).subscribe({
            next: () => {
                this.isSavingNavika = false;
                this.navikaFormOtvoren = false;
                this.snackBar.open('Navika sačuvana.', 'Zatvori', { duration: 3000 });
                this.ucitajNavike();
            },
            error: () => {
                this.isSavingNavika = false;
                this.snackBar.open('Greška pri čuvanju navike.', 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    oznaciDanas(navika: Navika): void {
        const danas = new Date().toISOString();
        this.navikaService.zabeleziPracenje(navika.navikaId, danas).subscribe({
            next: () => {
                this.snackBar.open('Zabeleženo za danas!', 'Zatvori', { duration: 2500 });
                this.ucitajNavike();
            }
        });
    }

    obrisiNaviku(navika: Navika): void {
        this.navikaService.obrisi(navika.navikaId).subscribe({
            next: () => {
                this.snackBar.open('Navika obrisana.', 'Zatvori', { duration: 3000 });
                this.ucitajNavike();
            }
        });
    }
}
