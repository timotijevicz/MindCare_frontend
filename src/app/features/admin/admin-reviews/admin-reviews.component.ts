import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RatingComponent } from '../../../shared/rating/rating.component';
import { RecenzijaService } from '../../../core/services/recenzija.service';
import { RecenzijaResponse } from '../../../core/models/recenzija.model';

@Component({
    selector: 'app-admin-reviews',
    standalone: true,
    imports: [
        CommonModule,
        MatIconModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatProgressSpinnerModule,
        MatSnackBarModule,
        RatingComponent
    ],
    templateUrl: './admin-reviews.component.html',
    styleUrls: ['./admin-reviews.component.scss']
})
export class AdminReviewsComponent implements OnInit {
    allReviews: RecenzijaResponse[] = [];
    filteredReviews: RecenzijaResponse[] = [];
    isLoading: boolean = true;
    selectedStatus: string = 'all';
    searchTerm: string = '';

    constructor(
        private recenzijaService: RecenzijaService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.loadReviews();
    }

    loadReviews(): void {
        this.isLoading = true;
        this.recenzijaService.getAllAdmin().subscribe({
            next: (data) => {
                this.allReviews = data;
                this.applyFilters();
                this.isLoading = false;
            },
            error: () => {
                this.isLoading = false;
                this.snackBar.open('Greška pri učitavanju recenzija.', 'Zatvori', { duration: 4000 });
            }
        });
    }

    applyFilters(): void {
        let filtered = this.allReviews;
        if (this.selectedStatus !== 'all') {
            filtered = filtered.filter(r => r.status === this.selectedStatus);
        }
        if (this.searchTerm.trim()) {
            const term = this.searchTerm.toLowerCase().trim();
            filtered = filtered.filter(r =>
                r.tekst.toLowerCase().includes(term) ||
                r.korisnikIme.toLowerCase().includes(term)
            );
        }
        this.filteredReviews = filtered;
    }

    filterReviews(): void { this.applyFilters(); }

    onSearch(event: Event): void {
        this.searchTerm = (event.target as HTMLInputElement).value;
        this.applyFilters();
    }

    approveReview(id: number): void {
        this.recenzijaService.updateStatus(id, { status: 'Odobreno' }).subscribe({
            next: () => {
                this.snackBar.open('Recenzija odobrena.', 'Zatvori', { duration: 3000 });
                this.loadReviews();
            },
            error: () => this.snackBar.open('Greška pri odobravanju.', 'Zatvori', { duration: 4000 })
        });
    }

    rejectReview(id: number): void {
        if (!confirm('Da li ste sigurni da želite da odbijete ovu recenziju?')) return;
        this.recenzijaService.updateStatus(id, { status: 'Odbijeno' }).subscribe({
            next: () => {
                this.snackBar.open('Recenzija odbijena.', 'Zatvori', { duration: 3000 });
                this.loadReviews();
            },
            error: () => this.snackBar.open('Greška pri odbijanju.', 'Zatvori', { duration: 4000 })
        });
    }

    deleteReview(id: number): void {
        if (!confirm('Da li ste sigurni da želite trajno da obrišete ovu recenziju?')) return;
        this.recenzijaService.delete(id).subscribe({
            next: () => {
                this.snackBar.open('Recenzija obrisana.', 'Zatvori', { duration: 3000 });
                this.loadReviews();
            },
            error: () => this.snackBar.open('Greška pri brisanju.', 'Zatvori', { duration: 4000 })
        });
    }
}
