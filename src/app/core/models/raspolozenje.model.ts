export interface KreirajRaspolozenje {
    ocenaRaspolozenja: number;
    emotikon: string;
    opis: string;
    uzrociStresa: string;
    afirmacija: string;
    kvalitetSna: number;
    kvalitetIshrane: number;
    nivoFizickeAktivnosti: number;
}

export interface Raspolozenje {
    raspolozenjeId: number;
    ocenaRaspolozenja: number;
    emotikon: string;
    opis: string;
    uzrociStresa: string;
    afirmacija: string;
    kvalitetSna: number;
    kvalitetIshrane: number;
    nivoFizickeAktivnosti: number;
    datumUnosa: string;
}

export interface StatistikaRaspolozenja {
    prosecnaOcena: number;
    brojUnosa: number;
    statistikaPoDanima: Record<string, number>;
    prosekPoDanuUNedelji: Record<string, number>;
}

export const EMOTIKONI = ['😢', '😔', '😐', '🙂', '😄'];
