import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { RaspolozenjeService } from '../../core/services/raspolozenje.service';
import { PodsetnikService } from '../../core/services/podsetnik.service';
import { ZakazivanjeService } from '../../core/services/zakazivanje.service';
import { Podsetnik } from '../../core/models/podsetnik.model';
import { Zakazivanje } from '../../core/models/zakazivanje.model';

const IKONICE_PODSETNIKA: Record<string, string> = {
    'Raspoloženje': 'mood',
    'Dnevnik': 'edit_note',
    'Meditacija': 'self_improvement',
    'Disanje': 'air'
};

const RUTE_PODSETNIKA: Record<string, string> = {
    'Raspoloženje': '/raspolozenje',
    'Dnevnik': '/dnevnik',
    'Meditacija': '/edukacija',
    'Disanje': '/edukacija'
};

const KLJUC_POSLEDNJI_PRIKAZ = 'dobrodoslica-poslednji-prikaz';

@Component({
    selector: 'app-dobrodoslica',
    standalone: true,
    imports: [CommonModule, RouterModule, MatIconModule],
    templateUrl: './dobrodoslica.component.html',
    styleUrls: ['./dobrodoslica.component.scss']
})
export class DobrodoslicaComponent implements OnInit {
    prikazano = false;
    ime = '';
    motivacionaPoruka = '';
    raspolozenjeUnetoDanas = true;
    aktivniPodsetnici: Podsetnik[] = [];
    danasnjaSesija: Zakazivanje | null = null;

    constructor(
        private authService: AuthService,
        private raspolozenjeService: RaspolozenjeService,
        private podsetnikService: PodsetnikService,
        private zakazivanjeService: ZakazivanjeService
    ) { }

    ngOnInit(): void {
        if (!this.authService.isClient()) return;

        const danas = new Date().toDateString();
        if (localStorage.getItem(KLJUC_POSLEDNJI_PRIKAZ) === danas) return;
        localStorage.setItem(KLJUC_POSLEDNJI_PRIKAZ, danas);

        this.prikazano = true;
        this.ime = (this.authService.getCurrentUser()?.fullName || '').split(' ')[0];

        this.podsetnikService.getMotivacionaPoruka().subscribe({
            next: (res) => { this.motivacionaPoruka = res.poruka; }
        });

        this.raspolozenjeService.getDanasnje().subscribe({
            next: (res: any) => { this.raspolozenjeUnetoDanas = !!(res && res.raspolozenjeId); },
            error: () => { this.raspolozenjeUnetoDanas = true; }
        });

        this.podsetnikService.getMoji().subscribe({
            next: (res) => { this.aktivniPodsetnici = res.filter(p => p.aktivan); },
            error: () => { this.aktivniPodsetnici = []; }
        });

        this.zakazivanjeService.getMoja().subscribe({
            next: (res) => {
                this.danasnjaSesija = res.find(z =>
                    z.status === 'Aktivno' && new Date(z.datumZakazane).toDateString() === danas
                ) || null;
            },
            error: () => { this.danasnjaSesija = null; }
        });
    }

    get imaPodsetnike(): boolean {
        return !this.raspolozenjeUnetoDanas || this.aktivniPodsetnici.length > 0 || !!this.danasnjaSesija;
    }

    ikonaZaTip(tip: string): string {
        return IKONICE_PODSETNIKA[tip] || 'notifications';
    }

    rutaZaTip(tip: string): string {
        return RUTE_PODSETNIKA[tip] || '/podrska';
    }

    zatvori(): void {
        this.prikazano = false;
    }
}
