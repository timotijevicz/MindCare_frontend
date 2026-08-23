export interface SOSKontakt {
    sosKontaktId: number;
    imeKontakta: string;
    telefon: string;
    email: string;
    napomena: string;
    aktivan: boolean;
    datumKreiranja: string;
}

export interface KreirajSOSKontakt {
    imeKontakta: string;
    telefon: string;
    email: string;
    napomena: string;
}
