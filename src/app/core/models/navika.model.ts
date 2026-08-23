export const KATEGORIJE_NAVIKE = ['Meditacija', 'Vežbanje', 'Čitanje', 'Dnevnik'] as const;
export const UCESTALOSTI_NAVIKE = ['Dnevno', 'Nedeljno', 'Mesečno'] as const;

export interface Navika {
    navikaId: number;
    nazivNavike: string;
    opis: string;
    kategorija: string;
    ucestalost: string;
    datumPocetka: string;
    aktivna: boolean;
    procenatIspunjavanja?: number;
}

export interface KreirajNaviku {
    nazivNavike: string;
    opis: string;
    kategorija: string;
    ucestalost: string;
}
