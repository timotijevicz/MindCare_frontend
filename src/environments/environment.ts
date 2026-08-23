// Lokalni razvoj (ng serve) — prazan apiUrl znači relativne /api/... putanje,
// koje proxy.conf.json prosleđuje ka lokalnom backend-u.
export const environment = {
    production: false,
    apiUrl: ''
};
