import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import { TerapeutPrikaz } from '../models/terapeut.model';
import { Profil } from '../models/profil.model';
import { KorisnikPrikaz } from '../models/klijent.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class KorisnikService {
    private readonly API_URL = `${environment.apiUrl}/api/Korisnik`;

    constructor(private http: HttpClient) { }

    getTerapeuti(): Observable<TerapeutPrikaz[]> {
        return this.http.get<TerapeutPrikaz[]>(`${this.API_URL}/terapeuti`);
    }

    getSviTerapeuti(): Observable<TerapeutPrikaz[]> {
        return this.http.get<TerapeutPrikaz[]>(`${this.API_URL}/terapeuti/svi`);
    }

    getTerapeutiZaKlijenta(): Observable<TerapeutPrikaz[]> {
        return this.http.get<TerapeutPrikaz[]>(`${this.API_URL}/terapeuti/moji`);
    }

    getProfil(): Observable<Profil | null> {
        return this.http.get<Profil>(`${this.API_URL}/profil`).pipe(
            catchError(() => of(null))
        );
    }

    azurirajProfil(profil: Profil): Observable<{ poruka: string; podaci: Profil }> {
        return this.http.put<{ poruka: string; podaci: Profil }>(`${this.API_URL}/profil`, profil);
    }

    getMojTerapeutProfil(): Observable<TerapeutPrikaz> {
        return this.http.get<TerapeutPrikaz>(`${this.API_URL}/terapeuti/moj-profil`);
    }

    azurirajMojTerapeutProfil(dto: { zvanje: string; licenca: string; opisPrakse: string; dostupan: boolean; satnicaKonzultacije: number }): Observable<{ poruka: string; podaci: TerapeutPrikaz }> {
        return this.http.put<{ poruka: string; podaci: TerapeutPrikaz }>(`${this.API_URL}/terapeuti/moj-profil`, dto);
    }

    getKlijenti(): Observable<KorisnikPrikaz[]> {
        return this.http.get<KorisnikPrikaz[]>(`${this.API_URL}/klijenti`);
    }

    postaviAktivnost(korisnikId: string, aktivan: boolean): Observable<{ poruka: string; aktivan: boolean }> {
        return this.http.put<{ poruka: string; aktivan: boolean }>(`${this.API_URL}/${korisnikId}/aktivnost`, { aktivan });
    }
}
