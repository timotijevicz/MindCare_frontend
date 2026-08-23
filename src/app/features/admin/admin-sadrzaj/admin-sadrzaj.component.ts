import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EdukativniSadrzajService } from '../../../core/services/edukativni-sadrzaj.service';
import { EdukativniSadrzaj, KATEGORIJE_SADRZAJA } from '../../../core/models/edukativni-sadrzaj.model';

@Component({
    selector: 'app-admin-sadrzaj',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatSnackBarModule
    ],
    templateUrl: './admin-sadrzaj.component.html',
    styleUrls: ['./admin-sadrzaj.component.scss']
})
export class AdminSadrzajComponent implements OnInit {
    kategorije = KATEGORIJE_SADRZAJA;
    sadrzaji: EdukativniSadrzaj[] = [];
    isLoading = true;
    formOtvoren = false;
    form!: FormGroup;
    isSaving = false;
    urediId: number | null = null;

    constructor(
        private fb: FormBuilder,
        private service: EdukativniSadrzajService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.form = this.fb.group({
            naslov: ['', Validators.required],
            opis: ['', Validators.required],
            kategorija: [this.kategorije[0], Validators.required],
            url: ['', Validators.required],
            autor: ['']
        });
        this.ucitaj();
    }

    ucitaj(): void {
        this.isLoading = true;
        this.service.getSvi().subscribe({
            next: (res) => { this.sadrzaji = res; this.isLoading = false; },
            error: () => { this.isLoading = false; }
        });
    }

    otvoriNovi(): void {
        this.urediId = null;
        this.form.reset({ naslov: '', opis: '', kategorija: this.kategorije[0], url: '', autor: '' });
        this.formOtvoren = true;
    }

    otvoriIzmenu(s: EdukativniSadrzaj): void {
        this.urediId = s.sadrzajId;
        this.form.reset({ naslov: s.naslov, opis: s.opis, kategorija: s.kategorija, url: s.url, autor: s.autor });
        this.formOtvoren = true;
    }

    zatvori(): void {
        this.formOtvoren = false;
    }

    sacuvaj(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }
        this.isSaving = true;
        const dto = this.form.value;
        const zahtev = this.urediId ? this.service.azuriraj(this.urediId, dto) : this.service.kreiraj(dto);
        zahtev.subscribe({
            next: () => {
                this.isSaving = false;
                this.formOtvoren = false;
                this.snackBar.open(this.urediId ? 'Sadržaj ažuriran.' : 'Sadržaj dodat.', 'Zatvori', { duration: 3000 });
                this.ucitaj();
            },
            error: () => {
                this.isSaving = false;
                this.snackBar.open('Greška pri čuvanju.', 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    obrisi(s: EdukativniSadrzaj): void {
        this.service.obrisi(s.sadrzajId).subscribe({
            next: () => {
                this.snackBar.open('Sadržaj obrisan.', 'Zatvori', { duration: 3000 });
                this.ucitaj();
            }
        });
    }
}
