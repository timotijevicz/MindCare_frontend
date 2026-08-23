import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EdukativniSadrzajService } from '../../core/services/edukativni-sadrzaj.service';
import { EdukativniSadrzaj, KATEGORIJE_SADRZAJA } from '../../core/models/edukativni-sadrzaj.model';

const IKONE_KATEGORIJE: Record<string, string> = {
    'Članak': 'article',
    'Video': 'play_circle',
    'Meditacija': 'self_improvement',
    'Vežba': 'fitness_center'
};

@Component({
    selector: 'app-edukacija',
    standalone: true,
    imports: [CommonModule, FormsModule, MatIconModule, MatProgressSpinnerModule],
    templateUrl: './edukacija.component.html',
    styleUrls: ['./edukacija.component.scss']
})
export class EdukacijaComponent implements OnInit {
    kategorije = KATEGORIJE_SADRZAJA;
    ikoneKategorije = IKONE_KATEGORIJE;

    sadrzaji: EdukativniSadrzaj[] = [];
    isLoading = true;
    filterKategorija = '';
    pretragaTekst = '';

    constructor(private service: EdukativniSadrzajService) { }

    ngOnInit(): void {
        this.ucitaj();
    }

    ucitaj(): void {
        this.isLoading = true;
        const izvor = this.filterKategorija
            ? this.service.getPoKategoriji(this.filterKategorija)
            : this.service.getSvi();

        izvor.subscribe({
            next: (res) => { this.sadrzaji = res; this.isLoading = false; },
            error: () => { this.isLoading = false; }
        });
    }

    postaviFilter(kategorija: string): void {
        this.filterKategorija = kategorija;
        this.pretragaTekst = '';
        this.ucitaj();
    }

    pretrazi(): void {
        const termin = this.pretragaTekst.trim();
        if (!termin) {
            this.ucitaj();
            return;
        }
        this.filterKategorija = '';
        this.isLoading = true;
        this.service.pretrazi(termin).subscribe({
            next: (res) => { this.sadrzaji = res; this.isLoading = false; },
            error: () => { this.isLoading = false; }
        });
    }
}
