export const TIPOVI_PODSETNIKA = ['Raspoloženje', 'Dnevnik', 'Meditacija', 'Disanje'] as const;

export interface Podsetnik {
    podsetnikId: number;
    tip: string;
    tekst: string;
    vremePodsetnika: string;
    aktivan: boolean;
    datumKreiranja: string;
}

export interface KreirajPodsetnik {
    tip: string;
    tekst: string;
    vremePodsetnika: string;
    aktivan: boolean;
}
