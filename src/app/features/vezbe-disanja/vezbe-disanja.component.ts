import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

interface FazaDisanja {
    naziv: string;
    uputstvo: string;
    trajanjeSekundi: number;
    skala: number;
}

interface SablonDisanja {
    kljuc: string;
    naziv: string;
    opis: string;
    faze: FazaDisanja[];
}

const SABLONI: SablonDisanja[] = [
    {
        kljuc: 'box',
        naziv: 'Kvadratno disanje',
        opis: 'Ravnomeran ritam 4-4-4-4 — smiruje nervni sistem i pomaže kod stresa.',
        faze: [
            { naziv: 'Udahni', uputstvo: 'Udahni polako kroz nos…', trajanjeSekundi: 4, skala: 1.35 },
            { naziv: 'Zadrži', uputstvo: 'Zadrži vazduh…', trajanjeSekundi: 4, skala: 1.35 },
            { naziv: 'Izdahni', uputstvo: 'Izdahni polako kroz usta…', trajanjeSekundi: 4, skala: 0.75 },
            { naziv: 'Zadrži', uputstvo: 'Zadrži pre sledećeg udaha…', trajanjeSekundi: 4, skala: 0.75 }
        ]
    },
    {
        kljuc: '478',
        naziv: '4-7-8 tehnika',
        opis: 'Popularna tehnika za brzo smirenje pred spavanje ili u trenutku anksioznosti.',
        faze: [
            { naziv: 'Udahni', uputstvo: 'Udahni polako kroz nos…', trajanjeSekundi: 4, skala: 1.35 },
            { naziv: 'Zadrži', uputstvo: 'Zadrži vazduh…', trajanjeSekundi: 7, skala: 1.35 },
            { naziv: 'Izdahni', uputstvo: 'Izdahni polako kroz usta…', trajanjeSekundi: 8, skala: 0.75 }
        ]
    }
];

@Component({
    selector: 'app-vezbe-disanja',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatButtonModule],
    templateUrl: './vezbe-disanja.component.html',
    styleUrls: ['./vezbe-disanja.component.scss']
})
export class VezbeDisanjaComponent implements OnDestroy {
    sabloni = SABLONI;
    izabraniSablon: SablonDisanja = SABLONI[0];

    pokrenuto = false;
    fazaIndeks = 0;
    preostaloSekundi = 0;
    zavrsenihCiklusa = 0;

    private intervalId: any;

    get trenutnaFaza(): FazaDisanja {
        return this.izabraniSablon.faze[this.fazaIndeks];
    }

    izaberiSablon(sablon: SablonDisanja): void {
        if (this.pokrenuto) this.zaustavi();
        this.izabraniSablon = sablon;
    }

    pokreni(): void {
        this.pokrenuto = true;
        this.fazaIndeks = 0;
        this.zavrsenihCiklusa = 0;
        this.preostaloSekundi = this.trenutnaFaza.trajanjeSekundi;

        this.intervalId = setInterval(() => {
            this.preostaloSekundi--;
            if (this.preostaloSekundi <= 0) {
                this.sledecaFaza();
            }
        }, 1000);
    }

    private sledecaFaza(): void {
        const sledeciIndeks = (this.fazaIndeks + 1) % this.izabraniSablon.faze.length;
        if (sledeciIndeks === 0) this.zavrsenihCiklusa++;
        this.fazaIndeks = sledeciIndeks;
        this.preostaloSekundi = this.trenutnaFaza.trajanjeSekundi;
    }

    zaustavi(): void {
        this.pokrenuto = false;
        clearInterval(this.intervalId);
        this.fazaIndeks = 0;
        this.preostaloSekundi = 0;
    }

    ngOnDestroy(): void {
        clearInterval(this.intervalId);
    }
}
