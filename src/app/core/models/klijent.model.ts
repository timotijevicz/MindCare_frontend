export interface KorisnikPrikaz {
    korisnikId: string;
    email: string;
    ime: string;
    prezime: string;
    anonimnaRegistracija: boolean;
    aktivnaNalog: boolean;
    datumKreiranja: string;
    zadnjaAktivnost: string;
    rola: string;
    jeTerapeut: boolean;
    opisProfila: string;
    profilnaSlika: string;
}
