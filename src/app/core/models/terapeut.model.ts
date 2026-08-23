export interface TerapeutPrikaz {
    terapeutId: number;
    korisnikId: string;
    ime: string;
    prezime: string;
    email: string;
    zvanje: string;
    licenca: string;
    opisPrakse: string;
    dostupan: boolean;
    satnicaKonzultacije: number;
    datumRegistracije: string;
    profilnaSlika: string;
}
