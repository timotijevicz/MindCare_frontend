import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cilj, KorakCilja, KreirajCilj } from '../models/cilj.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class CiljService {
    private readonly API_URL = `${environment.apiUrl}/api/Cilj`;

    constructor(private http: HttpClient) { }

    getMoji(): Observable<Cilj[]> {
        return this.http.get<Cilj[]>(this.API_URL);
    }

    kreiraj(dto: KreirajCilj): Observable<{ poruka: string; podaci: Cilj }> {
        return this.http.post<{ poruka: string; podaci: Cilj }>(this.API_URL, dto);
    }

    azuriraj(id: number, dto: KreirajCilj): Observable<{ poruka: string; podaci: Cilj }> {
        return this.http.put<{ poruka: string; podaci: Cilj }>(`${this.API_URL}/${id}`, dto);
    }

    dodajKorak(ciljId: number, opisKoraka: string): Observable<{ poruka: string; podaci: KorakCilja }> {
        return this.http.post<{ poruka: string; podaci: KorakCilja }>(`${this.API_URL}/${ciljId}/koraci`, { opisKoraka });
    }

    zavrsiKorak(korakId: number): Observable<{ poruka: string; podaci: KorakCilja }> {
        return this.http.post<{ poruka: string; podaci: KorakCilja }>(`${this.API_URL}/koraci/${korakId}/zavrsi`, {});
    }

    ponistiKorak(korakId: number): Observable<{ poruka: string; podaci: KorakCilja }> {
        return this.http.post<{ poruka: string; podaci: KorakCilja }>(`${this.API_URL}/koraci/${korakId}/ponisti`, {});
    }

    obrisi(id: number): Observable<{ poruka: string }> {
        return this.http.delete<{ poruka: string }>(`${this.API_URL}/${id}`);
    }
}
