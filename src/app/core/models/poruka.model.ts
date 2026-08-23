export interface Poruka {
    porukaId: number;
    posiljaocId: string;
    primalacId: string;
    imePosiljaoca: string;
    imePrimaoca: string;
    sadrzaj: string;
    procitana: boolean;
    datumSlanja: string;
    datumCitanja: string | null;
    sesijaId: number | null;
}
