import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KreirajSOSKontakt, SOSKontakt } from '../models/sos-kontakt.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class SOSKontaktService {
    private readonly API_URL = `${environment.apiUrl}/api/SOSKontakt`;

    constructor(private http: HttpClient) { }

    getMoji(): Observable<SOSKontakt[]> {
        return this.http.get<SOSKontakt[]>(this.API_URL);
    }

    kreiraj(dto: KreirajSOSKontakt): Observable<{ poruka: string; podaci: SOSKontakt }> {
        return this.http.post<{ poruka: string; podaci: SOSKontakt }>(this.API_URL, dto);
    }

    obrisi(id: number): Observable<{ poruka: string }> {
        return this.http.delete<{ poruka: string }>(`${this.API_URL}/${id}`);
    }
}
