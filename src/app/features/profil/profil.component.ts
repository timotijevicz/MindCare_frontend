import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { KorisnikService } from '../../core/services/korisnik.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-profil',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        RouterModule,
        MatButtonModule,
        MatIconModule,
        MatSlideToggleModule,
        MatProgressSpinnerModule,
        MatSnackBarModule
    ],
    templateUrl: './profil.component.html',
    styleUrls: ['./profil.component.scss']
})
export class ProfilComponent implements OnInit {
    form!: FormGroup;
    terapeutForm!: FormGroup;
    isLoading = true;
    isSaving = false;

    brisanjeOtvoreno = false;
    potvrdaBrisanja = '';
    isDeleting = false;

    constructor(
        private fb: FormBuilder,
        private korisnikService: KorisnikService,
        public authService: AuthService,
        private snackBar: MatSnackBar,
        private router: Router
    ) { }

    ngOnInit(): void {
        if (this.authService.isTherapist()) {
            this.terapeutForm = this.fb.group({
                zvanje: [''],
                licenca: [''],
                opisPrakse: [''],
                satnicaKonzultacije: [0],
                dostupan: [true]
            });

            this.korisnikService.getMojTerapeutProfil().subscribe({
                next: (profil) => {
                    this.terapeutForm.patchValue(profil);
                    this.isLoading = false;
                },
                error: () => { this.isLoading = false; }
            });
            return;
        }

        this.form = this.fb.group({
            opisProfila: [''],
            preferiraniSat: [''],
            cilj: [''],
            primiMotivacionuPoruku: [true],
            primiPodsetnik: [true],
            profilnaSlika: ['']
        });

        this.korisnikService.getProfil().subscribe(profil => {
            if (profil) {
                this.form.patchValue(profil);
            }
            this.isLoading = false;
        });
    }

    onSubmit(): void {
        this.isSaving = true;
        this.korisnikService.azurirajProfil(this.form.value).subscribe({
            next: () => {
                this.isSaving = false;
                this.snackBar.open('Profil sačuvan.', 'Zatvori', { duration: 3000 });
            },
            error: () => {
                this.isSaving = false;
                this.snackBar.open('Greška pri čuvanju profila.', 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    onSubmitTerapeut(): void {
        this.isSaving = true;
        this.korisnikService.azurirajMojTerapeutProfil(this.terapeutForm.value).subscribe({
            next: () => {
                this.isSaving = false;
                this.snackBar.open('Profil sačuvan.', 'Zatvori', { duration: 3000 });
            },
            error: () => {
                this.isSaving = false;
                this.snackBar.open('Greška pri čuvanju profila.', 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    otvoriBrisanje(): void {
        this.potvrdaBrisanja = '';
        this.brisanjeOtvoreno = true;
    }

    zatvoriBrisanje(): void {
        this.brisanjeOtvoreno = false;
    }

    obrisiNalog(): void {
        if (this.potvrdaBrisanja !== 'OBRIŠI') return;
        this.isDeleting = true;
        this.authService.obrisiMojNalog().subscribe({
            next: () => {
                this.authService.logout();
                this.router.navigate(['/']);
                this.snackBar.open('Nalog i lični podaci su obrisani.', 'Zatvori', { duration: 5000 });
            },
            error: (err) => {
                this.isDeleting = false;
                const poruka = err.error?.message || 'Greška pri brisanju naloga.';
                this.snackBar.open(poruka, 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }
}
