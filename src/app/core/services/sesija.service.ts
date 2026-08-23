import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KreirajSesiju, Sesija } from '../models/sesija.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class SesijaService {
    private readonly API_URL = `${environment.apiUrl}/api/Sesija`;

    constructor(private http: HttpClient) { }

    kreiraj(dto: KreirajSesiju): Observable<{ poruka: string; podaci: Sesija }> {
        return this.http.post<{ poruka: string; podaci: Sesija }>(this.API_URL, dto);
    }

    getMojeKaoTerapeut(): Observable<Sesija[]> {
        return this.http.get<Sesija[]>(`${this.API_URL}/moje-kao-terapeut`);
    }

    getMojeKaoKlijent(): Observable<Sesija[]> {
        return this.http.get<Sesija[]>(`${this.API_URL}/moje-kao-klijent`);
    }

    azurirajStatus(id: number, status: string): Observable<{ poruka: string }> {
        return this.http.put<{ poruka: string }>(`${this.API_URL}/${id}/status`, JSON.stringify(status), {
            headers: { 'Content-Type': 'application/json' }
        });
    }

    sacuvajBeleske(id: number, beleske: string): Observable<{ poruka: string }> {
        return this.http.post<{ poruka: string }>(`${this.API_URL}/${id}/beleske`, JSON.stringify(beleske), {
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
