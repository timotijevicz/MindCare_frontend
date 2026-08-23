import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { KorisnikService } from '../../core/services/korisnik.service';
import { EdukativniSadrzajService } from '../../core/services/edukativni-sadrzaj.service';
import { RecenzijaService } from '../../core/services/recenzija.service';
import { ReviewListComponent } from '../reviews/review-list/review-list.component';
import { ReviewFormComponent } from '../reviews/review-form/review-form.component';
import { DobrodoslicaComponent } from '../../shared/dobrodoslica/dobrodoslica.component';

interface Feature {
    icon: string;
    title: string;
    description: string;
}

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, ReviewListComponent, ReviewFormComponent, DobrodoslicaComponent],
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
    @ViewChild('reviewList') reviewList!: ReviewListComponent;

    brojTerapeuta: number | null = null;
    brojSadrzaja: number | null = null;
    prosecnaOcena: number | null = null;

    constructor(
        public authService: AuthService,
        private korisnikService: KorisnikService,
        private sadrzajService: EdukativniSadrzajService,
        private recenzijaService: RecenzijaService
    ) { }

    ngOnInit(): void {
        this.korisnikService.getTerapeuti().subscribe({
            next: (res) => { this.brojTerapeuta = res.length; },
            error: () => { this.brojTerapeuta = 0; }
        });

        this.sadrzajService.getSvi().subscribe({
            next: (res) => { this.brojSadrzaja = res.length; },
            error: () => { this.brojSadrzaja = 0; }
        });

        this.recenzijaService.getAll().subscribe({
            next: (res) => {
                if (res.length) {
                    this.prosecnaOcena = res.reduce((zbir, r) => zbir + r.ocena, 0) / res.length;
                } else {
                    this.prosecnaOcena = null;
                }
            },
            error: () => { this.prosecnaOcena = null; }
        });
    }

    features: Feature[] = [
        {
            icon: 'mood',
            title: 'Praćenje raspoloženja',
            description: 'Nekoliko sekundi dnevno — oceni raspoloženje, dodaj beleške o snu, stresu i aktivnosti, i vremenom vidi jasnu sliku.'
        },
        {
            icon: 'edit_note',
            title: 'Dnevnik misli',
            description: 'Privatan prostor za misli i brige, sa opcijom da odabranu belešku podeliš sa svojim terapeutom.'
        },
        {
            icon: 'forum',
            title: 'Komunikacija sa terapeutom',
            description: 'Poruke i zakazivanje termina na jednom mestu, bez čekanja u redu za telefon.'
        },
        {
            icon: 'trending_up',
            title: 'Analitika napretka',
            description: 'Grafikoni koji pokažu obrasce — na primer, kad ti je raspoloženje najčešće nisko.'
        },
        {
            icon: 'self_improvement',
            title: 'Vežbe i meditacije',
            description: 'Vođene meditacije i disajne vežbe za trenutke kad ti treba pauza.'
        },
        {
            icon: 'track_changes',
            title: 'Ciljevi i navike',
            description: 'Postavi cilj, razbij ga na male korake i prati kako ih otkačinješ jedan po jedan.'
        },
        {
            icon: 'notifications_active',
            title: 'Podsetnici i podrška',
            description: 'Blag podsetnik da zapišeš raspoloženje ili predahneš, tačno kad ti odgovara.'
        },
        {
            icon: 'verified_user',
            title: 'Sigurnost i privatnost',
            description: 'Šifrovana komunikacija i puna kontrola nad tim ko vidi tvoje podatke.'
        }
    ];
}
