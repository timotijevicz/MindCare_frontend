export const KATEGORIJE_DNEVNIKA = ['Anksioznost', 'Depresija', 'Sreća', 'Motivacija'] as const;
export type KategorijaDnevnika = typeof KATEGORIJE_DNEVNIKA[number];

export interface KreirajBelisku {
    naslov: string;
    sadrzaj: string;
    kategorija: string;
    deljena: boolean;
    deljenjeTerapeutId: string | null;
}

export interface Beleska {
    beleskaId: number;
    naslov: string;
    sadrzaj: string;
    kategorija: string;
    deljena: boolean;
    datumKreiranja: string;
    datumAzuriranja: string | null;
    korisnikIme: string;
}
