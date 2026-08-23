import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { User } from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly API_URL = `${environment.apiUrl}/api/Auth`;
    private currentUserSubject = new BehaviorSubject<User | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient) {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            try {
                this.currentUserSubject.next(JSON.parse(storedUser));
            } catch (e) {
                console.error('Failed to parse stored user', e);
            }
        }
    }

    
    login(credentials: { email: string; lozinka: string }): Observable<any> {
        // Backend očekuje PascalCase imena polja
        const payload = {
            Email: credentials.email,
            Lozinka: credentials.lozinka
        };
        return this.http.post<any>(`${this.API_URL}/login`, payload)
            .pipe(
                tap(response => {
                    if (response && response.token) {
                        const user: User = {
                            id: response.korisnikId,
                            email: response.email,
                            fullName: `${response.ime} ${response.prezime}`.trim(),
                            role: this.mapRole(response.rola),
                            isAnonymous: false,
                            createdAt: new Date()
                        };
                        localStorage.setItem('currentUser', JSON.stringify(user));
                        localStorage.setItem('token', response.token);
                        this.currentUserSubject.next(user);
                    }
                })
            );
    }

    register(data: any): Observable<any> {
        // data već treba da bude u PascalCase (prepravljeno u RegisterComponent)
        return this.http.post<any>(`${this.API_URL}/registracija`, data);
    }

    pokreniResetLozinke(email: string): Observable<{ message: string; token: string }> {
        return this.http.post<{ message: string; token: string }>(`${this.API_URL}/reset-password-init`, { Email: email });
    }

    potvrdiResetLozinke(email: string, token: string, novaLozinka: string): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(`${this.API_URL}/reset-password-confirm`, {
            Email: email,
            Token: token,
            NovaLozinka: novaLozinka
        });
    }

    obrisiMojNalog(): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(`${this.API_URL}/obrisi-moj-nalog`, {});
    }

    logout(): void {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('token');
        this.currentUserSubject.next(null);
    }

    /**
     * Panic mode: odmah briše lokalne podatke i napušta aplikaciju.
     * Napomena: JavaScript ne može da obriše istoriju pregledača (browser bezbednosno
     * ograničenje) — ovo čisti ono što app kontroliše (sesiju, keš) i odlazi na neutralnu stranicu.
     */
    panicMode(): void {
        localStorage.clear();
        sessionStorage.clear();
        this.currentUserSubject.next(null);
        window.location.replace('https://www.google.com');
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }

    isAuthenticated(): boolean {
        return !!this.currentUserSubject.value && !!this.getToken();
    }

    getUserRole(): string | null {
        return this.currentUserSubject.value?.role || null;
    }

    isAdmin(): boolean {
        return this.getUserRole() === 'admin';
    }

    isTherapist(): boolean {
        return this.getUserRole() === 'therapist';
    }

    isClient(): boolean {
        return this.getUserRole() === 'client';
    }

    getCurrentUser(): User | null {
        return this.currentUserSubject.value;
    }

    // Helper za mapiranje role
    private mapRole(rola: string): 'admin' | 'therapist' | 'client' {
        switch (rola) {
            case 'Administrator': return 'admin';
            case 'Terapeut': return 'therapist';
            default: return 'client';
        }
    }
}