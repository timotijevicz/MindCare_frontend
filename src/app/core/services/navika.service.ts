import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KreirajNaviku, Navika } from '../models/navika.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class NavikaService {
    private readonly API_URL = `${environment.apiUrl}/api/Navika`;

    constructor(private http: HttpClient) { }

    getMoje(): Observable<Navika[]> {
        return this.http.get<Navika[]>(this.API_URL);
    }

    kreiraj(dto: KreirajNaviku): Observable<{ poruka: string; podaci: Navika }> {
        return this.http.post<{ poruka: string; podaci: Navika }>(this.API_URL, dto);
    }

    zabeleziPracenje(navikaId: number, datum: string): Observable<{ poruka: string }> {
        return this.http.post<{ poruka: string }>(`${this.API_URL}/${navikaId}/pracenje`, {
            datum,
            zavrseno: true,
            komentar: ''
        });
    }

    getStatistika(navikaId: number, brojDana = 30): Observable<{ procenatIspunjavanja: number }> {
        return this.http.get<{ procenatIspunjavanja: number }>(`${this.API_URL}/${navikaId}/statistika`, {
            params: { brojDana }
        });
    }

    deaktiviraj(navikaId: number): Observable<{ poruka: string }> {
        return this.http.post<{ poruka: string }>(`${this.API_URL}/${navikaId}/deaktiviraj`, {});
    }

    aktiviraj(navikaId: number): Observable<{ poruka: string }> {
        return this.http.post<{ poruka: string }>(`${this.API_URL}/${navikaId}/aktiviraj`, {});
    }

    obrisi(navikaId: number): Observable<{ poruka: string }> {
        return this.http.delete<{ poruka: string }>(`${this.API_URL}/${navikaId}`);
    }
}
