import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KreirajZakazivanje, Zakazivanje } from '../models/zakazivanje.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ZakazivanjeService {
    private readonly API_URL = `${environment.apiUrl}/api/Zakazivanje`;

    constructor(private http: HttpClient) { }

    kreiraj(dto: KreirajZakazivanje): Observable<{ poruka: string; podaci: Zakazivanje }> {
        return this.http.post<{ poruka: string; podaci: Zakazivanje }>(this.API_URL, dto);
    }

    getMoja(): Observable<Zakazivanje[]> {
        return this.http.get<Zakazivanje[]>(`${this.API_URL}/moja`);
    }

    getZaTerapeuta(terapeutId: number): Observable<Zakazivanje[]> {
        return this.http.get<Zakazivanje[]>(`${this.API_URL}/terapeut/${terapeutId}`);
    }

    azurirajStatus(id: number, status: string): Observable<{ poruka: string }> {
        return this.http.put<{ poruka: string }>(`${this.API_URL}/${id}/status`, JSON.stringify(status), {
            headers: { 'Content-Type': 'application/json' }
        });
    }

    otkazi(id: number): Observable<{ poruka: string }> {
        return this.http.post<{ poruka: string }>(`${this.API_URL}/${id}/otkazi`, {});
    }
}
