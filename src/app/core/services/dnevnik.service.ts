import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Beleska, KreirajBelisku } from '../models/dnevnik.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class DnevnikService {
    private readonly API_URL = `${environment.apiUrl}/api/DnevnikMisli`;

    constructor(private http: HttpClient) { }

    kreiraj(dto: KreirajBelisku): Observable<{ poruka: string; podaci: Beleska }> {
        return this.http.post<{ poruka: string; podaci: Beleska }>(this.API_URL, dto);
    }

    getMoje(): Observable<Beleska[]> {
        return this.http.get<Beleska[]>(this.API_URL);
    }

    getPoKategoriji(kategorija: string): Observable<Beleska[]> {
        return this.http.get<Beleska[]>(`${this.API_URL}/kategorija/${kategorija}`);
    }

    azuriraj(id: number, dto: KreirajBelisku): Observable<{ poruka: string; podaci: Beleska }> {
        return this.http.put<{ poruka: string; podaci: Beleska }>(`${this.API_URL}/${id}`, dto);
    }

    podeli(id: number, terapeutId: string): Observable<{ poruka: string }> {
        return this.http.post<{ poruka: string }>(`${this.API_URL}/${id}/podeli/${terapeutId}`, {});
    }

    ukiniDeljenje(id: number): Observable<{ poruka: string }> {
        return this.http.post<{ poruka: string }>(`${this.API_URL}/${id}/ukini-deljenje`, {});
    }

    obrisi(id: number): Observable<{ poruka: string }> {
        return this.http.delete<{ poruka: string }>(`${this.API_URL}/${id}`);
    }

    getDeljeneSaMnom(): Observable<Beleska[]> {
        return this.http.get<Beleska[]>(`${this.API_URL}/deljene-sa-mnom`);
    }

    pretrazi(pojam: string): Observable<Beleska[]> {
        return this.http.get<Beleska[]>(`${this.API_URL}/pretraga`, { params: { q: pojam } });
    }
}
