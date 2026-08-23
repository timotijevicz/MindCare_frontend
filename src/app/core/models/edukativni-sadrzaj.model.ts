export const KATEGORIJE_SADRZAJA = ['Članak', 'Video', 'Meditacija', 'Vežba'] as const;

export interface EdukativniSadrzaj {
    sadrzajId: number;
    naslov: string;
    opis: string;
    kategorija: string;
    url: string;
    autor: string;
    datumObjave: string;
}

export interface KreirajEdukativniSadrzaj {
    naslov: string;
    opis: string;
    kategorija: string;
    url: string;
    autor: string;
}
