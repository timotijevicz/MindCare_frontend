import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatMenuModule],
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
    isScrolled = false;
    mobileMenuOpen = false;

    constructor(public authService: AuthService, private router: Router) { }

    ngOnInit(): void {
        this.checkScroll();
    }

    @HostListener('window:scroll')
    checkScroll(): void {
        this.isScrolled = window.scrollY > 20;
    }

    toggleMobileMenu(): void {
        this.mobileMenuOpen = !this.mobileMenuOpen;
        document.body.style.overflow = this.mobileMenuOpen ? 'hidden' : '';
    }

    logout(): void {
        this.authService.logout();
        this.mobileMenuOpen = false;
        document.body.style.overflow = '';
        this.router.navigate(['/']);
    }
}
