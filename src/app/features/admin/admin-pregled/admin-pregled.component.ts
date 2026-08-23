import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { KorisnikService } from '../../../core/services/korisnik.service';
import { EdukativniSadrzajService } from '../../../core/services/edukativni-sadrzaj.service';
import { RecenzijaService } from '../../../core/services/recenzija.service';

@Component({
    selector: 'app-admin-pregled',
    standalone: true,
    imports: [CommonModule, RouterModule, MatProgressSpinnerModule],
    templateUrl: './admin-pregled.component.html',
    styleUrls: ['./admin-pregled.component.scss']
})
export class AdminPregledComponent implements OnInit {
    isLoading = true;
    brojKlijenata = 0;
    brojTerapeuta = 0;
    brojSadrzaja = 0;
    brojRecenzija = 0;
    recenzijeNaCekanju = 0;

    constructor(
        private korisnikService: KorisnikService,
        private sadrzajService: EdukativniSadrzajService,
        private recenzijaService: RecenzijaService
    ) { }

    ngOnInit(): void {
        this.korisnikService.getKlijenti().subscribe(res => { this.brojKlijenata = res.length; this.proveriUcitano(); });
        this.korisnikService.getSviTerapeuti().subscribe(res => { this.brojTerapeuta = res.length; this.proveriUcitano(); });
        this.sadrzajService.getSvi().subscribe(res => { this.brojSadrzaja = res.length; this.proveriUcitano(); });
        this.recenzijaService.getAllAdmin().subscribe(res => {
            this.brojRecenzija = res.length;
            this.recenzijeNaCekanju = res.filter(r => r.status === 'NaCekanju').length;
            this.proveriUcitano();
        });
    }

    private ucitanihDelova = 0;
    private proveriUcitano(): void {
        this.ucitanihDelova++;
        if (this.ucitanihDelova >= 4) this.isLoading = false;
    }
}
