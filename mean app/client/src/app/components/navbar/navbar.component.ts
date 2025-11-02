import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  shouldShowAuthButtons(): boolean {
    return this.router.url === '/' && !this.authService.isLoggedIn();
  }

  goLogin(): void {
    console.log('Navbar: goLogin clicked');
    this.router.navigate(['/login']).catch(err => console.error('Navigation error', err));
  }

  goRegister(): void {
    console.log('Navbar: goRegister clicked');
    this.router.navigate(['/register']).catch(err => console.error('Navigation error', err));
  }
}



