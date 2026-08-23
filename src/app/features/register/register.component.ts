import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatRadioModule,
        MatSlideToggleModule,
        MatCheckboxModule,
        MatProgressSpinnerModule,
        MatSnackBarModule
    ],
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {
    registerForm!: FormGroup;
    hidePassword = true;
    hideConfirmPassword = true;
    isLoading = false;

    constructor(
        private fb: FormBuilder,
        private router: Router,
        private snackBar: MatSnackBar,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.registerForm = this.fb.group({
            fullName: ['', [Validators.required]],
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(6)]],
            confirmPassword: ['', [Validators.required]],
            role: ['client', [Validators.required]],
            anonymous: [false],
            terms: [false, [Validators.requiredTrue]],
            // Therapist specific fields
            zvanje: ['', []],
            licenca: ['', []],
            opisPrakse: [''],
            satnica: [null, []]
        }, {
            validators: [this.passwordMatchValidator, this.therapistValidator.bind(this)]
        });
    }

    passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
        const password = control.get('password');
        const confirm = control.get('confirmPassword');
        if (password && confirm && password.value !== confirm.value) {
            return { passwordMismatch: true };
        }
        return null;
    }

    // Custom validator for therapist required fields
    therapistValidator(group: AbstractControl): ValidationErrors | null {
        const role = group.get('role')?.value;
        if (role === 'therapist') {
            const zvanje = group.get('zvanje');
            const licenca = group.get('licenca');
            const satnica = group.get('satnica');
            const errors: any = {};
            if (!zvanje?.value) errors.zvanjeRequired = true;
            if (!licenca?.value) errors.licencaRequired = true;
            if (!satnica?.value || satnica.value <= 0) errors.satnicaRequired = true;
            return Object.keys(errors).length ? errors : null;
        }
        return null;
    }

    onSubmit(): void {
    if (this.registerForm.invalid) {
        this.registerForm.markAllAsTouched();
        return;
    }

    this.isLoading = true;

    const formValue = this.registerForm.value;
    const nameParts = (formValue.fullName || '').trim().split(' ');
    const ime = nameParts[0] || '';
    const prezime = nameParts.slice(1).join(' ') || ime;

    // Imena polja moraju biti identična kao u backend RegisterDTO (PascalCase)
    const payload: any = {
        Email: formValue.email,
        Lozinka: formValue.password,
        Ime: ime,
        Prezime: prezime,
        AnonimnaRegistracija: formValue.anonymous,
        TipKorisnika: formValue.role === 'therapist' ? 'Terapeut' : 'Klijent', // tačan string
    };

    if (formValue.role === 'therapist') {
        payload.Zvanje = formValue.zvanje;
        payload.Licenca = formValue.licenca;
        payload.OpisPrakse = formValue.opisPrakse || '';
        payload.SatnicaKonzultacije = formValue.satnica;
    }

    this.authService.register(payload).subscribe({
        next: (response) => {
            this.isLoading = false;
            this.snackBar.open('Nalog uspešno kreiran! Prijavite se.', 'Zatvori', {
                duration: 4000,
                horizontalPosition: 'center',
                verticalPosition: 'bottom',
                panelClass: ['success-snackbar']
            });
            this.router.navigate(['/login']);
        },
        error: (err) => {
            this.isLoading = false;
            const poruka = err.error?.poruka || err.error?.title || 'Greška pri registraciji.';
            this.snackBar.open(poruka, 'Zatvori', {
                duration: 5000,
                horizontalPosition: 'center',
                verticalPosition: 'bottom',
                panelClass: ['error-snackbar']
            });
        }
    });
}
}
