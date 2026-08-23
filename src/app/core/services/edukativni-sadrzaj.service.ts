import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EdukativniSadrzaj, KreirajEdukativniSadrzaj } from '../models/edukativni-sadrzaj.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class EdukativniSadrzajService {
    private readonly API_URL = `${environment.apiUrl}/api/EdukativniSadrzaj`;

    constructor(private http: HttpClient) { }

    getSvi(): Observable<EdukativniSadrzaj[]> {
        return this.http.get<EdukativniSadrzaj[]>(this.API_URL);
    }

    getPoKategoriji(kategorija: string): Observable<EdukativniSadrzaj[]> {
        return this.http.get<EdukativniSadrzaj[]>(`${this.API_URL}/kategorija/${kategorija}`);
    }

    pretrazi(termin: string): Observable<EdukativniSadrzaj[]> {
        return this.http.get<EdukativniSadrzaj[]>(`${this.API_URL}/pretraga`, { params: { termin } });
    }

    kreiraj(dto: KreirajEdukativniSadrzaj): Observable<{ poruka: string; podaci: EdukativniSadrzaj }> {
        return this.http.post<{ poruka: string; podaci: EdukativniSadrzaj }>(this.API_URL, dto);
    }

    azuriraj(id: number, dto: KreirajEdukativniSadrzaj): Observable<{ poruka: string; podaci: EdukativniSadrzaj }> {
        return this.http.put<{ poruka: string; podaci: EdukativniSadrzaj }>(`${this.API_URL}/${id}`, dto);
    }

    obrisi(id: number): Observable<{ poruka: string }> {
        return this.http.delete<{ poruka: string }>(`${this.API_URL}/${id}`);
    }
}
