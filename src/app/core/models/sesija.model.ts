export const TIPOVI_SESIJE = ['Tekstualna', 'Audio', 'Video'] as const;

export interface Sesija {
    sesijaId: number;
    klijentId: string;
    terapeutId: string;
    imeKlijenta: string;
    imeTerapeuta: string;
    tip: string;
    status: string;
    datumSesije: string;
    trajanjeSesijeMinuta: number;
    beleskeTerapeuta: string;
    feedbackKlijenta: string;
    datumKreiranja: string;
}

export interface KreirajSesiju {
    klijentId: string;
    tip: string;
    datumSesije: string;
    trajanjeSesijeMinuta: number;
}
