export interface RecenzijaResponse {
    id: number;
    tekst: string;
    ocena: number;
    datumKreiranja: Date;
    korisnikIme: string;
    korisnikId: string;
    status: 'NaCekanju' | 'Odobreno' | 'Odbijeno';
}

export interface RecenzijaCreate {
    tekst: string;
    ocena: number;
}

export interface RecenzijaUpdateStatus {
    status: 'Odobreno' | 'Odbijeno';
}
