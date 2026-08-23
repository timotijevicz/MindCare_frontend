import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { LoginComponent } from './features/login/login.component';
import { RegisterComponent } from './features/register/register.component';
import { ZaboravljenaLozinkaComponent } from './features/zaboravljena-lozinka/zaboravljena-lozinka.component';
import { PrivatnostComponent } from './features/privatnost/privatnost.component';
import { AdminReviewsComponent } from './features/admin/admin-reviews/admin-reviews.component';
import { RaspolozenjeComponent } from './features/raspolozenje/raspolozenje.component';
import { DnevnikComponent } from './features/dnevnik/dnevnik.component';
import { ProfilComponent } from './features/profil/profil.component';
import { AnalitikaComponent } from './features/analitika/analitika.component';
import { CiljeviComponent } from './features/ciljevi/ciljevi.component';
import { PodrskaComponent } from './features/podrska/podrska.component';
import { EdukacijaComponent } from './features/edukacija/edukacija.component';
import { VezbeDisanjaComponent } from './features/vezbe-disanja/vezbe-disanja.component';
import { SesijeComponent } from './features/sesije/sesije.component';
import { TerapeutPanelComponent } from './features/terapeut-panel/terapeut-panel.component';
import { AdminPregledComponent } from './features/admin/admin-pregled/admin-pregled.component';
import { AdminSadrzajComponent } from './features/admin/admin-sadrzaj/admin-sadrzaj.component';
import { AdminKorisniciComponent } from './features/admin/admin-korisnici/admin-korisnici.component';
import { AdminGuard } from './core/guards/admin.guard';
import { AuthGuard } from './core/guards/auth.guard';
import { TherapistGuard } from './core/guards/therapist.guard';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },
    { path: 'zaboravljena-lozinka', component: ZaboravljenaLozinkaComponent },
    { path: 'privatnost', component: PrivatnostComponent },
    { path: 'raspolozenje', component: RaspolozenjeComponent, canActivate: [AuthGuard] },
    { path: 'dnevnik', component: DnevnikComponent, canActivate: [AuthGuard] },
    { path: 'analitika', component: AnalitikaComponent, canActivate: [AuthGuard] },
    { path: 'ciljevi', component: CiljeviComponent, canActivate: [AuthGuard] },
    { path: 'podrska', component: PodrskaComponent, canActivate: [AuthGuard] },
    { path: 'vezbe-disanja', component: VezbeDisanjaComponent, canActivate: [AuthGuard] },
    { path: 'edukacija', component: EdukacijaComponent },
    { path: 'sesije', component: SesijeComponent, canActivate: [AuthGuard] },
    { path: 'terapeut/panel', component: TerapeutPanelComponent, canActivate: [TherapistGuard] },
    { path: 'profil', component: ProfilComponent, canActivate: [AuthGuard] },
    { path: 'admin/pregled', component: AdminPregledComponent, canActivate: [AdminGuard] },
    { path: 'admin/korisnici', component: AdminKorisniciComponent, canActivate: [AdminGuard] },
    { path: 'admin/reviews', component: AdminReviewsComponent, canActivate: [AdminGuard] },
    { path: 'admin/sadrzaj', component: AdminSadrzajComponent, canActivate: [AdminGuard] },
    { path: '**', redirectTo: '' }
];
