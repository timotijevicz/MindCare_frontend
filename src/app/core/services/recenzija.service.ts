import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RecenzijaResponse, RecenzijaCreate, RecenzijaUpdateStatus } from '../models/recenzija.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class RecenzijaService {
    private readonly API_URL = `${environment.apiUrl}/api/Recenzije`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<RecenzijaResponse[]> {
        return this.http.get<RecenzijaResponse[]>(this.API_URL);
    }

    getAllAdmin(): Observable<RecenzijaResponse[]> {
        return this.http.get<RecenzijaResponse[]>(`${this.API_URL}/all`);
    }

    getById(id: number): Observable<RecenzijaResponse> {
        return this.http.get<RecenzijaResponse>(`${this.API_URL}/${id}`);
    }

    create(data: RecenzijaCreate): Observable<RecenzijaResponse> {
        return this.http.post<RecenzijaResponse>(this.API_URL, data);
    }

    updateStatus(id: number, data: RecenzijaUpdateStatus): Observable<void> {
        return this.http.put<void>(`${this.API_URL}/${id}/status`, data);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/${id}`);
    }
}
