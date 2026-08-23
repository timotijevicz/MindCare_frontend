import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RatingComponent } from '../../../shared/rating/rating.component';
import { RecenzijaResponse } from '../../../core/models/recenzija.model';
import { RecenzijaService } from '../../../core/services/recenzija.service';

@Component({
    selector: 'app-review-list',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatProgressSpinnerModule, RatingComponent],
    template: `
        <div class="review-list" *ngIf="!isLoading; else loading">
            <div *ngIf="reviews.length === 0" class="empty-state">
                <mat-icon>chat_bubble_outline</mat-icon>
                <p>Još uvek nema recenzija. Budi prvi koji će ostaviti utisak!</p>
            </div>

            <div *ngFor="let review of reviews" class="review-card">
                <div class="review-header">
                    <div class="review-author">
                        <div class="avatar">{{ review.korisnikIme.charAt(0) || '?' }}</div>
                        <div class="author-info">
                            <span class="author-name">{{ review.korisnikIme }}</span>
                            <span class="review-date">{{ review.datumKreiranja | date:'dd.MM.yyyy.' }}</span>
                        </div>
                    </div>
                    <app-rating [rating]="review.ocena" [readonly]="true" [showLabel]="false"></app-rating>
                </div>
                <p class="review-text">{{ review.tekst }}</p>
                <div class="review-status" *ngIf="showStatus">
                    <span class="status-badge"
                        [class.approved]="review.status === 'Odobreno'"
                        [class.pending]="review.status === 'NaCekanju'"
                        [class.rejected]="review.status === 'Odbijeno'">
                        {{ review.status }}
                    </span>
                </div>
            </div>
        </div>

        <ng-template #loading>
            <div class="loading-spinner">
                <mat-spinner diameter="40"></mat-spinner>
            </div>
        </ng-template>
    `,
    styles: [`
        .review-list {
            display: flex;
            flex-direction: column;
            gap: 20px;
            padding: 16px 0;
        }
        .review-card {
            background: white;
            border-radius: 16px;
            padding: 20px 24px;
            box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
            border: 1px solid #F3F4F6;
            transition: all 0.2s ease;
        }
        .review-card:hover {
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
            transform: translateY(-2px);
        }
        .review-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 12px;
        }
        .review-author {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: linear-gradient(135deg, #6C5CE7, #A29BFE);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            font-size: 16px;
            flex-shrink: 0;
        }
        .author-info {
            display: flex;
            flex-direction: column;
        }
        .author-name {
            font-weight: 600;
            color: #1A1A2E;
            font-size: 15px;
        }
        .review-date {
            font-size: 12px;
            color: #9CA3AF;
        }
        .review-text {
            font-size: 15px;
            line-height: 1.7;
            color: #4B5563;
            margin: 8px 0 0 52px;
            word-wrap: break-word;
        }
        .review-status {
            margin-top: 12px;
            padding-left: 52px;
        }
        .status-badge {
            display: inline-block;
            font-size: 12px;
            font-weight: 500;
            padding: 4px 12px;
            border-radius: 20px;
        }
        .status-badge.approved { background: #D1FAE5; color: #065F46; }
        .status-badge.pending  { background: #FEF3C7; color: #92400E; }
        .status-badge.rejected { background: #FEE2E2; color: #991B1B; }
        .empty-state {
            text-align: center;
            padding: 40px 0;
            color: #9CA3AF;
        }
        .empty-state mat-icon {
            font-size: 48px;
            width: 48px;
            height: 48px;
            color: #D1D5DB;
        }
        .empty-state p {
            font-size: 16px;
            margin-top: 12px;
        }
        .loading-spinner {
            display: flex;
            justify-content: center;
            padding: 40px 0;
        }
    `]
})
export class ReviewListComponent implements OnInit {
    @Input() showStatus: boolean = false;
    reviews: RecenzijaResponse[] = [];
    isLoading: boolean = true;

    constructor(private recenzijaService: RecenzijaService) { }

    ngOnInit(): void {
        this.loadReviews();
    }

    loadReviews(): void {
        this.isLoading = true;
        const obs = this.showStatus
            ? this.recenzijaService.getAllAdmin()
            : this.recenzijaService.getAll();

        obs.subscribe({
            next: (data) => { this.reviews = data; this.isLoading = false; },
            error: () => { this.isLoading = false; }
        });
    }

    refresh(): void {
        this.loadReviews();
    }
}
