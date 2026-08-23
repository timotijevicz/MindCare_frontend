export interface Zakazivanje {
    zakazivanjeSesijeId: number;
    klijentId: string;
    imeKlijenta: string;
    terapeutId: number;
    imeTerapeuta: string;
    datumZakazane: string;
    status: string;
    napomena: string;
    datumKreiranja: string;
}

export interface KreirajZakazivanje {
    terapeutId: number;
    datumZakazane: string;
    napomena: string;
}
