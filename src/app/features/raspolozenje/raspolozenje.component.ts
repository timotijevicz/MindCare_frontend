import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RaspolozenjeService } from '../../core/services/raspolozenje.service';
import { EMOTIKONI, Raspolozenje, StatistikaRaspolozenja } from '../../core/models/raspolozenje.model';

@Component({
    selector: 'app-raspolozenje',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatSnackBarModule
    ],
    templateUrl: './raspolozenje.component.html',
    styleUrls: ['./raspolozenje.component.scss']
})
export class RaspolozenjeComponent implements OnInit {
    emotikoni = EMOTIKONI;
    form!: FormGroup;
    isLoading = false;
    isSaving = false;
    unosDanas = false;
    istorija: Raspolozenje[] = [];
    statistika: StatistikaRaspolozenja | null = null;

    constructor(
        private fb: FormBuilder,
        private raspolozenjeService: RaspolozenjeService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.form = this.fb.group({
            ocenaRaspolozenja: [5, [Validators.required, Validators.min(1), Validators.max(10)]],
            emotikon: ['🙂'],
            opis: [''],
            uzrociStresa: [''],
            afirmacija: [''],
            kvalitetSna: [5, [Validators.required, Validators.min(1), Validators.max(10)]],
            kvalitetIshrane: [5, [Validators.required, Validators.min(1), Validators.max(10)]],
            nivoFizickeAktivnosti: [5, [Validators.required, Validators.min(1), Validators.max(10)]]
        });

        this.ucitajDanasnje();
        this.ucitajIstoriju();
        this.ucitajStatistiku();
    }

    ucitajDanasnje(): void {
        this.raspolozenjeService.getDanasnje().subscribe({
            next: (res: any) => {
                if (res && res.raspolozenjeId) {
                    this.unosDanas = true;
                    this.form.patchValue({
                        ocenaRaspolozenja: res.ocenaRaspolozenja,
                        emotikon: res.emotikon || '🙂',
                        opis: res.opis || '',
                        uzrociStresa: res.uzrociStresa || '',
                        afirmacija: res.afirmacija || '',
                        kvalitetSna: res.kvalitetSna,
                        kvalitetIshrane: res.kvalitetIshrane,
                        nivoFizickeAktivnosti: res.nivoFizickeAktivnosti
                    });
                } else {
                    this.unosDanas = false;
                }
            }
        });
    }

    ucitajIstoriju(): void {
        this.isLoading = true;
        this.raspolozenjeService.getMoja().subscribe({
            next: (res) => {
                this.istorija = res.sort((a, b) => new Date(b.datumUnosa).getTime() - new Date(a.datumUnosa).getTime());
                this.isLoading = false;
            },
            error: () => { this.isLoading = false; }
        });
    }

    ucitajStatistiku(): void {
        this.raspolozenjeService.getStatistika(30).subscribe({
            next: (res) => { this.statistika = res; }
        });
    }

    biraEmotikon(emoji: string): void {
        this.form.patchValue({ emotikon: emoji });
    }

    onSubmit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }
        this.isSaving = true;
        this.raspolozenjeService.kreiraj(this.form.value).subscribe({
            next: () => {
                this.isSaving = false;
                this.unosDanas = true;
                this.snackBar.open('Raspoloženje sačuvano.', 'Zatvori', { duration: 3000 });
                this.ucitajIstoriju();
                this.ucitajStatistiku();
            },
            error: (err) => {
                this.isSaving = false;
                const poruka = err.error?.poruka || 'Greška pri čuvanju raspoloženja.';
                this.snackBar.open(poruka, 'Zatvori', { duration: 4000, panelClass: ['error-snackbar'] });
            }
        });
    }

    obrisi(id: number): void {
        this.raspolozenjeService.obrisi(id).subscribe({
            next: () => {
                this.snackBar.open('Unos obrisan.', 'Zatvori', { duration: 3000 });
                this.ucitajIstoriju();
                this.ucitajStatistiku();
                this.ucitajDanasnje();
            }
        });
    }

    get dnevniProseci(): { datum: Date; prosek: number }[] {
        if (!this.statistika?.statistikaPoDanima) return [];
        return Object.entries(this.statistika.statistikaPoDanima)
            .map(([datum, prosek]) => ({ datum: this.parsirajDatum(datum), prosek: prosek as number }))
            .sort((a, b) => a.datum.getTime() - b.datum.getTime());
    }

    private parsirajDatum(datum: string): Date {
        const [dan, mesec, godina] = datum.split('.').map(Number);
        return new Date(godina, mesec - 1, dan);
    }

    private readonly redosledDana: [string, string][] = [
        ['Ponedeljak', 'Pon'], ['Utorak', 'Uto'], ['Sreda', 'Sre'], ['Četvrtak', 'Čet'],
        ['Petak', 'Pet'], ['Subota', 'Sub'], ['Nedelja', 'Ned']
    ];

    get prosekPoDanu(): { naziv: string; kratica: string; prosek: number }[] {
        const podaci = this.statistika?.prosekPoDanuUNedelji;
        if (!podaci) return [];
        // Dictionary na backendu ne garantuje redosled — uvek prikazujemo Pon → Ned.
        return this.redosledDana.map(([naziv, kratica]) => ({ naziv, kratica, prosek: podaci[naziv] ?? 0 }));
    }

    get najlosijiDan(): { naziv: string; prosek: number } | null {
        const saPodacima = this.prosekPoDanu.filter(d => d.prosek > 0);
        if (saPodacima.length < 2) return null;
        return saPodacima.reduce((min, d) => d.prosek < min.prosek ? d : min, saPodacima[0]);
    }
}
