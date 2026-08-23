import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KreirajPodsetnik, Podsetnik } from '../models/podsetnik.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class PodsetnikService {
    private readonly API_URL = `${environment.apiUrl}/api/Podsetnik`;

    constructor(private http: HttpClient) { }

    getMoji(): Observable<Podsetnik[]> {
        return this.http.get<Podsetnik[]>(this.API_URL);
    }

    kreiraj(dto: KreirajPodsetnik): Observable<{ poruka: string; podaci: Podsetnik }> {
        return this.http.post<{ poruka: string; podaci: Podsetnik }>(this.API_URL, dto);
    }

    aktiviraj(id: number): Observable<{ poruka: string }> {
        return this.http.post<{ poruka: string }>(`${this.API_URL}/${id}/aktiviraj`, {});
    }

    deaktiviraj(id: number): Observable<{ poruka: string }> {
        return this.http.post<{ poruka: string }>(`${this.API_URL}/${id}/deaktiviraj`, {});
    }

    obrisi(id: number): Observable<{ poruka: string }> {
        return this.http.delete<{ poruka: string }>(`${this.API_URL}/${id}`);
    }

    getMotivacionaPoruka(): Observable<{ poruka: string }> {
        return this.http.get<{ poruka: string }>(`${this.API_URL}/motivaciona-poruka`);
    }
}
