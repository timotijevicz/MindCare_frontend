import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DnevnikService } from '../../core/services/dnevnik.service';
import { KorisnikService } from '../../core/services/korisnik.service';
import { Beleska, KATEGORIJE_DNEVNIKA } from '../../core/models/dnevnik.model';
import { TerapeutPrikaz } from '../../core/models/terapeut.model';

@Component({
    selector: 'app-dnevnik',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatSnackBarModule
    ],
    templateUrl: './dnevnik.component.html',
    styleUrls: ['./dnevnik.component.scss']
})
export class DnevnikComponent implements OnInit {
    kategorije = KATEGORIJE_DNEVNIKA;
    beleske: Beleska[] = [];
    terapeuti: TerapeutPrikaz[] = [];
    isLoading = false;
    isSaving = false;
    filterKategorija = '';
    formOtvoren = false;
    urediId: number | null = null;
    pretragaControl = new FormControl('');

    form!: FormGroup;

    constructor(
        private fb: FormBuilder,
        private dnevnikService: DnevnikService,
        private korisnikService: KorisnikService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.form = this.fb.group({
            naslov: ['', Validators.required],
            sadrzaj: ['', Validators.required],
            kategorija: [this.kategorije[0], Validators.required],
            deljena: [false],
            deljenjeTerapeutId: ['']
        });

        this.ucitajBeleske();
        this.korisnikService.getTerapeutiZaKlijenta().subscribe({
            next: (res) => { this.terapeuti = res; },
            error: () => { this.terapeuti = []; }
        });

        this.pretragaControl.valueChanges.pipe(
            debounceTime(300),
            distinctUntilChanged()
        ).subscribe(() => this.ucitajBeleske());
    }

    ucitajBeleske(): void {
        this.isLoading = true;
        const pojamPretrage = (this.pretragaControl.value || '').trim();

        const izvor = pojamPretrage
            ? this.dnevnikService.pretrazi(pojamPretrage)
            : this.filterKategorija
                ? this.dnevnikService.getPoKategoriji(this.filterKategorija)
                : this.dnevnikService.getMoje();

        izvor.subscribe({
            next: (res) => {
                this.beleske = res.sort((a, b) => new Date(b.datumKreiranja).getTime() - new Date(a.datumKreiranja).getTime());
                this.isLoading = false;
            },
            error: () => { this.isLoading = false; }
        });
    }

    postaviFilter(kategorija: string): void {
        this.filterKategorija = kategorija;
        this.ucitajBeleske();
    }

    otvoriNovu(): void {
        this.urediId = null;
        this.form.reset({ naslov: '', sadrzaj: '', kategorija: this.kategorije[0], deljena: false, deljenjeTerapeutId: '' });
        this.formOtvoren = true;
    }

    otvoriIzmenu(b: Beleska): void {
        this.urediId = b.beleskaId;
        this.form.reset({
            naslov: b.naslov,
            sadrzaj: b.sadrzaj,
            kategorija: b.kategorija,
            deljena: b.deljena,
            deljenjeTerapeutId: ''
        });
        this.formOtvoren = true;
    }

    zatvoriForm(): void {
        this.formOtvoren = false;
    }

    onSubmit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }
        this.isSaving = true;
        const dto = this.form.value;

        const zahtev = this.urediId
            ? this.dnevnikService.azuriraj(this.urediId, dto)
            : this.dnevnikService.kreiraj(dto);

        zahtev.subscribe({
            next: () => {
                this.isSaving = false;
                this.formOtvoren = false;
                this.snackBar.open(this.urediId ? 'Beleška ažurirana.' : 'Beleška sačuvana.', 'Zatvori', { duration: 3000 });
                this.ucitajBeleske();
            },
            error: (err) => {
                this.isSaving = false;
                const poruka = err.error?.poruka || 'Greška pri čuvanju beleške.';
                this.snackBar.open(poruka, 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    podeliSaTerapeutom(b: Beleska, terapeutId: string): void {
        if (!terapeutId) return;
        this.dnevnikService.podeli(b.beleskaId, terapeutId).subscribe({
            next: () => {
                this.snackBar.open('Beleška podeljena sa terapeutom.', 'Zatvori', { duration: 3000 });
                this.ucitajBeleske();
            }
        });
    }

    ukiniDeljenje(b: Beleska): void {
        this.dnevnikService.ukiniDeljenje(b.beleskaId).subscribe({
            next: () => {
                this.snackBar.open('Deljenje ukinuto.', 'Zatvori', { duration: 3000 });
                this.ucitajBeleske();
            }
        });
    }

    obrisi(b: Beleska): void {
        this.dnevnikService.obrisi(b.beleskaId).subscribe({
            next: () => {
                this.snackBar.open('Beleška obrisana.', 'Zatvori', { duration: 3000 });
                this.ucitajBeleske();
            }
        });
    }
}
