import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { PodsetnikService } from '../../core/services/podsetnik.service';

const INTERVAL_PROVERE_MS = 20000;
const KLJUC_OKINUTIH = 'podsetnici-okinuti';

@Component({
    selector: 'app-zivi-podsetnici',
    standalone: true,
    template: ''
})
export class ZiviPodsetniciComponent implements OnInit, OnDestroy {
    private intervalId: any;

    constructor(
        private authService: AuthService,
        private podsetnikService: PodsetnikService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.intervalId = setInterval(() => this.proveriPodsetnike(), INTERVAL_PROVERE_MS);
    }

    ngOnDestroy(): void {
        clearInterval(this.intervalId);
    }

    private proveriPodsetnike(): void {
        if (!this.authService.isClient() || !this.authService.isAuthenticated()) return;

        this.podsetnikService.getMoji().subscribe({
            next: (podsetnici) => {
                const sada = new Date();
                const trenutnoVreme = `${String(sada.getHours()).padStart(2, '0')}:${String(sada.getMinutes()).padStart(2, '0')}`;
                const danas = sada.toDateString();
                const okinuti = this.ucitajOkinute();

                for (const p of podsetnici) {
                    if (!p.aktivan) continue;
                    if (p.vremePodsetnika.slice(0, 5) !== trenutnoVreme) continue;

                    const kljuc = `${p.podsetnikId}-${danas}`;
                    if (okinuti.has(kljuc)) continue;

                    okinuti.add(kljuc);
                    this.snackBar.open(`⏰ Podsetnik: ${p.tekst}`, 'Zatvori', {
                        duration: 10000,
                        panelClass: ['reminder-snackbar']
                    });
                }

                this.sacuvajOkinute(okinuti);
            }
        });
    }

    private ucitajOkinute(): Set<string> {
        try {
            const sirovo = sessionStorage.getItem(KLJUC_OKINUTIH);
            return sirovo ? new Set(JSON.parse(sirovo)) : new Set();
        } catch {
            return new Set();
        }
    }

    private sacuvajOkinute(okinuti: Set<string>): void {
        sessionStorage.setItem(KLJUC_OKINUTIH, JSON.stringify([...okinuti]));
    }
}
