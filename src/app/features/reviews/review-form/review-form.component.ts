import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RatingComponent } from '../../../shared/rating/rating.component';
import { RecenzijaService } from '../../../core/services/recenzija.service';

@Component({
    selector: 'app-review-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatSnackBarModule,
        RatingComponent
    ],
    template: `
        <div class="review-form-container">
            <h3 *ngIf="!isSubmitted">
                <mat-icon>rate_review</mat-icon>
                Ostavi svoj utisak
            </h3>

            <form [formGroup]="reviewForm" (ngSubmit)="onSubmit()" *ngIf="!isSubmitted">
                <mat-form-field appearance="outline" class="form-field">
                    <mat-label>Vaš utisak o aplikaciji *</mat-label>
                    <textarea matInput formControlName="tekst" rows="4"
                        placeholder="Napišite šta vam se sviđa, šta bi mogli da poboljšamo..."></textarea>
                    <mat-error *ngIf="reviewForm.get('tekst')?.hasError('required') && reviewForm.get('tekst')?.touched">
                        Tekst recenzije je obavezan
                    </mat-error>
                    <mat-error *ngIf="reviewForm.get('tekst')?.hasError('maxlength')">
                        Maksimalno 2000 karaktera
                    </mat-error>
                </mat-form-field>

                <div class="rating-section">
                    <label class="rating-label">Ocena *</label>
                    <app-rating [rating]="rating" (ratingChange)="onRatingChange($event)"></app-rating>
                    <span class="rating-error" *ngIf="rating === 0 && reviewForm.touched">
                        Molimo odaberite ocenu
                    </span>
                </div>

                <button mat-raised-button type="submit" class="btn-submit"
                        [disabled]="reviewForm.invalid || rating === 0 || isLoading">
                    <mat-spinner diameter="20" *ngIf="isLoading"></mat-spinner>
                    <mat-icon *ngIf="!isLoading">send</mat-icon>
                    <span>{{ isLoading ? 'Slanje...' : 'Pošalji recenziju' }}</span>
                </button>
            </form>

            <div class="submitted-message" *ngIf="isSubmitted">
                <mat-icon class="success-icon">check_circle</mat-icon>
                <h3>Hvala na recenziji!</h3>
                <p>Vaša recenzija je poslata na odobrenje. Biće prikazana nakon verifikacije.</p>
                <button mat-stroked-button (click)="resetForm()">Napišite još jednu recenziju</button>
            </div>
        </div>
    `,
    styles: [`
        .review-form-container {
            background: #F9FAFB;
            border-radius: 20px;
            padding: 28px 32px;
            margin: 24px 0 32px;
            border: 1px solid #E5E7EB;
        }
        .review-form-container h3 {
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 20px;
            font-weight: 600;
            color: #1A1A2E;
            margin: 0 0 20px;
        }
        .review-form-container h3 mat-icon { color: #6C5CE7; }
        .form-field { width: 100%; }
        .rating-section {
            display: flex;
            align-items: center;
            gap: 16px;
            margin: 8px 0 20px;
            flex-wrap: wrap;
        }
        .rating-label {
            font-size: 15px;
            font-weight: 500;
            color: #4B5563;
        }
        .rating-error {
            font-size: 12px;
            color: #f44336;
        }
        .btn-submit {
            background: linear-gradient(135deg, #6C5CE7, #A29BFE) !important;
            color: white !important;
            font-weight: 600 !important;
            font-size: 15px !important;
            padding: 0 28px !important;
            height: 46px !important;
            border-radius: 23px !important;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }
        .btn-submit:disabled { opacity: 0.6; }
        .submitted-message {
            text-align: center;
            padding: 20px 0;
        }
        .success-icon {
            font-size: 56px !important;
            width: 56px !important;
            height: 56px !important;
            color: #10B981;
        }
        .submitted-message h3 { font-size: 22px; margin: 12px 0 8px; color: #1A1A2E; }
        .submitted-message p { color: #6B7280; font-size: 15px; margin: 0 0 20px; }
        .submitted-message button { border-color: #6C5CE7 !important; color: #6C5CE7 !important; }
    `]
})
export class ReviewFormComponent {
    @Output() reviewSubmitted = new EventEmitter<void>();

    reviewForm: FormGroup;
    rating: number = 0;
    isLoading: boolean = false;
    isSubmitted: boolean = false;

    constructor(
        private fb: FormBuilder,
        private recenzijaService: RecenzijaService,
        private snackBar: MatSnackBar
    ) {
        this.reviewForm = this.fb.group({
            tekst: ['', [Validators.required, Validators.maxLength(2000)]],
            ocena: [null, [Validators.required, Validators.min(1), Validators.max(5)]]
        });
    }

    onRatingChange(value: number): void {
        this.rating = value;
        this.reviewForm.patchValue({ ocena: value });
        this.reviewForm.get('ocena')?.markAsTouched();
    }

    onSubmit(): void {
        if (this.reviewForm.invalid || this.rating === 0) {
            this.reviewForm.markAllAsTouched();
            return;
        }

        this.isLoading = true;
        this.recenzijaService.create({ tekst: this.reviewForm.value.tekst, ocena: this.rating }).subscribe({
            next: () => {
                this.isLoading = false;
                this.isSubmitted = true;
                this.reviewSubmitted.emit();
                this.snackBar.open('Recenzija uspešno poslata!', 'Zatvori', {
                    duration: 4000,
                    horizontalPosition: 'center',
                    verticalPosition: 'bottom'
                });
            },
            error: (err) => {
                this.isLoading = false;
                let message = 'Greška pri slanju recenzije.';
                if (err.status === 401) message = 'Morate biti prijavljeni da biste ostavili recenziju.';
                else if (err.status === 403) message = 'Samo klijenti mogu ostaviti recenziju.';
                this.snackBar.open(message, 'Zatvori', { duration: 5000, horizontalPosition: 'center', verticalPosition: 'bottom' });
            }
        });
    }

    resetForm(): void {
        this.isSubmitted = false;
        this.rating = 0;
        this.reviewForm.reset();
        this.reviewForm.get('ocena')?.setValue(null);
    }
}
