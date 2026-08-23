export const KATEGORIJE_CILJA = ['MentalnoZdravlje', 'FizičkoZdravlje', 'Odnosi', 'Karijera'] as const;

export interface KorakCilja {
    korakId: number;
    ciljId: number;
    opisKoraka: string;
    zavrsen: boolean;
    datumZavrsetka: string | null;
}

export interface Cilj {
    ciljId: number;
    nazivCilja: string;
    opis: string;
    kategorija: string;
    datumPocetka: string;
    datumZavrsetka: string | null;
    status: string;
    procenatNapretka: number;
    koraci: KorakCilja[];
}

export interface KreirajCilj {
    nazivCilja: string;
    opis: string;
    kategorija: string;
    datumZavrsetka: string | null;
}
