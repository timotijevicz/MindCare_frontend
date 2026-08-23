import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-rating',
    standalone: true,
    imports: [CommonModule, MatIconModule],
    template: `
        <div class="rating-container">
            <span
                *ngFor="let i of [0,1,2,3,4]"
                class="star"
                [class.filled]="i < (hoverRating || rating)"
                (click)="setRating(i + 1)"
                (mouseenter)="!readonly && (hoverRating = i + 1)"
                (mouseleave)="hoverRating = 0"
                [style.cursor]="readonly ? 'default' : 'pointer'">
                <mat-icon>{{ i < (hoverRating || rating) ? 'star' : 'star_border' }}</mat-icon>
            </span>
            <span class="rating-label" *ngIf="showLabel">
                {{ rating }} / 5
            </span>
        </div>
    `,
    styles: [`
        .rating-container {
            display: flex;
            align-items: center;
            gap: 2px;
        }
        .star {
            display: inline-flex;
            font-size: 24px;
            width: 28px;
            height: 28px;
            transition: transform 0.15s ease;
            color: #D1D5DB;
        }
        .star.filled {
            color: #FBBF24;
        }
        .star:hover {
            transform: scale(1.15);
        }
        .star mat-icon {
            font-size: 24px;
            width: 24px;
            height: 24px;
        }
        .rating-label {
            font-size: 14px;
            font-weight: 500;
            color: #6B7280;
            margin-left: 8px;
        }
    `]
})
export class RatingComponent {
    @Input() rating: number = 0;
    @Input() readonly: boolean = false;
    @Input() showLabel: boolean = true;
    @Output() ratingChange = new EventEmitter<number>();

    hoverRating: number = 0;

    setRating(value: number): void {
        if (this.readonly) return;
        this.rating = value;
        this.ratingChange.emit(value);
    }
}
