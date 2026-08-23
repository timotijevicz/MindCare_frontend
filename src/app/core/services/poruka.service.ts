import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Poruka } from '../models/poruka.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class PorukaService {
    private readonly API_URL = `${environment.apiUrl}/api/Poruka`;

    constructor(private http: HttpClient) { }

    posalji(primalacId: string, sadrzaj: string, sesijaId: number | null = null): Observable<{ poruka: string; podaci: Poruka }> {
        return this.http.post<{ poruka: string; podaci: Poruka }>(this.API_URL, { primalacId, sadrzaj, sesijaId });
    }

    getKonverzacija(korisnikId: string): Observable<Poruka[]> {
        return this.http.get<Poruka[]>(`${this.API_URL}/konverzacija/${korisnikId}`);
    }

    getNeprocitane(): Observable<{ brojNeprocitanih: number; poruke: Poruka[] }> {
        return this.http.get<{ brojNeprocitanih: number; poruke: Poruka[] }>(`${this.API_URL}/neprocitane`);
    }

    oznaciKaoProcitanu(id: number): Observable<{ poruka: string }> {
        return this.http.put<{ poruka: string }>(`${this.API_URL}/${id}/procitano`, {});
    }
}
