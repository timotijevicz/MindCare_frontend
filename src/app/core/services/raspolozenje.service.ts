import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KreirajRaspolozenje, Raspolozenje, StatistikaRaspolozenja } from '../models/raspolozenje.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class RaspolozenjeService {
    private readonly API_URL = `${environment.apiUrl}/api/Raspolozenje`;

    constructor(private http: HttpClient) { }

    kreiraj(dto: KreirajRaspolozenje): Observable<{ poruka: string; podaci: Raspolozenje }> {
        return this.http.post<{ poruka: string; podaci: Raspolozenje }>(this.API_URL, dto);
    }

    getMoja(): Observable<Raspolozenje[]> {
        return this.http.get<Raspolozenje[]>(this.API_URL);
    }

    getDanasnje(): Observable<Raspolozenje | { poruka: string; podaci: null }> {
        return this.http.get<Raspolozenje | { poruka: string; podaci: null }>(`${this.API_URL}/danas`);
    }

    getStatistika(brojDana = 30): Observable<StatistikaRaspolozenja> {
        return this.http.get<StatistikaRaspolozenja>(`${this.API_URL}/statistika`, {
            params: { brojDana }
        });
    }

    obrisi(id: number): Observable<{ poruka: string }> {
        return this.http.delete<{ poruka: string }>(`${this.API_URL}/${id}`);
    }

    getZaKlijenta(klijentId: string): Observable<Raspolozenje[]> {
        return this.http.get<Raspolozenje[]>(`${this.API_URL}/klijent/${klijentId}`);
    }
}
