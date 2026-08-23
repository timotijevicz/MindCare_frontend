import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-zaboravljena-lozinka',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatSnackBarModule
    ],
    templateUrl: './zaboravljena-lozinka.component.html',
    styleUrls: ['./zaboravljena-lozinka.component.scss']
})
export class ZaboravljenaLozinkaComponent {
    faza: 'email' | 'nova-lozinka' | 'gotovo' = 'email';
    isLoading = false;
    hidePassword = true;

    emailForm: FormGroup;
    lozinkaForm: FormGroup;

    email = '';
    private token = '';

    constructor(
        private fb: FormBuilder,
        private authService: AuthService,
        private snackBar: MatSnackBar,
        private router: Router
    ) {
        this.emailForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]]
        });
        this.lozinkaForm = this.fb.group({
            novaLozinka: ['', [Validators.required, Validators.minLength(6)]],
            potvrdaLozinke: ['', [Validators.required]]
        }, { validators: [this.lozinkeSeSlazu] });
    }

    private lozinkeSeSlazu(group: FormGroup) {
        const a = group.get('novaLozinka');
        const b = group.get('potvrdaLozinke');
        if (a && b && a.value !== b.value) return { mismatch: true };
        return null;
    }

    posaljiEmail(): void {
        if (this.emailForm.invalid) {
            this.emailForm.markAllAsTouched();
            return;
        }
        this.isLoading = true;
        this.email = this.emailForm.value.email;

        this.authService.pokreniResetLozinke(this.email).subscribe({
            next: (res) => {
                this.isLoading = false;
                this.token = res.token;
                this.faza = 'nova-lozinka';
            },
            error: (err) => {
                this.isLoading = false;
                const poruka = err.error?.message || 'Greška pri pokretanju reseta lozinke.';
                this.snackBar.open(poruka, 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    postaviNovuLozinku(): void {
        if (this.lozinkaForm.invalid) {
            this.lozinkaForm.markAllAsTouched();
            return;
        }
        this.isLoading = true;

        this.authService.potvrdiResetLozinke(this.email, this.token, this.lozinkaForm.value.novaLozinka).subscribe({
            next: () => {
                this.isLoading = false;
                this.faza = 'gotovo';
                setTimeout(() => this.router.navigate(['/login']), 2500);
            },
            error: (err) => {
                this.isLoading = false;
                const poruka = err.error?.message || 'Greška pri resetovanju lozinke.';
                this.snackBar.open(poruka, 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }
}
