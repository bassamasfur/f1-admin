import { credentials } from './core/config/credentials';


import { Component, signal, inject, effect, OnInit } from '@angular/core';
import { AuthService } from './core/services/auth.service';
import { FirestoreService } from './core/services/firestore.service';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { StartMenuComponent } from './features/start-menu/start-menu.component';
import { CollectionTableComponent } from './features/collection-table/collection-table.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [StartMenuComponent, CollectionTableComponent, CommonModule, HttpClientModule]
})
export class App implements OnInit {
  readonly authService = inject(AuthService);
  readonly selectedCollection = signal<string | null>(null);
  readonly connectionStatus = signal<'pending' | 'ok' | 'error'>('pending');
  readonly connectionMessage = signal<string>('');
  readonly loginError = signal<string>('');
  private firestoreService = inject(FirestoreService);

  async onLogin(email: string, password: string) {
    // Forzar log siempre, incluso si los campos están vacíos
    console.log('[Login] Intento de login. Email:', email, '| Password:', password);
    this.loginError.set('');
    if (!email || !password) {
      this.loginError.set('Debes ingresar email y contraseña.');
      console.warn('[Login] Faltan datos en el formulario');
      return;
    }
    try {
      await this.authService.login(email, password);
      console.log('[Login] Login ejecutado, esperando cambio de usuario...');
    } catch (e) {
      const msg = (e as any)?.message || 'Error desconocido al iniciar sesión';
      this.loginError.set(msg);
      console.error('[Login] Error:', msg);
    }
  }

  onLoginButtonClick() {
    console.log('[Login] Botón clickeado');
  }

  // Registro eliminado, solo login disponible

  constructor() {
    console.log('[App] Constructor ejecutado');
    // Solo conectar a Firestore si el usuario está autenticado
    effect(() => {
      const user = this.authService.user();
      if (user) {
        this.checkConnection();
      } else {
        this.connectionStatus.set('error');
        this.connectionMessage.set('Debes iniciar sesión para conectar a Firestore.');
      }
    });
  }

  async ngOnInit() {
    console.log('[App] ngOnInit ejecutado');
    // Autologin con credenciales del archivo de configuración
    try {
      await this.authService.login(credentials.email, credentials.password);
      console.log('[App] Autologin exitoso');
    } catch (e) {
      const msg = (e as any)?.message || 'Error desconocido en autologin';
      this.loginError?.set?.(msg);
      console.error('[App] Autologin fallido:', msg);
    }
  }

  async checkConnection() {
    this.connectionStatus.set('pending');
    this.connectionMessage.set('Verificando conexión a Firestore...');
    const ok = await this.firestoreService.checkConnection();
    if (ok) {
      this.connectionStatus.set('ok');
      this.connectionMessage.set('Conexión exitosa a Firestore');
    } else {
      // Revisar si el usuario está autenticado para mostrar mensaje adecuado
      if (!this.authService.user()) {
        this.connectionStatus.set('error');
        this.connectionMessage.set('Debes iniciar sesión para conectar a Firestore.');
      } else {
        this.connectionStatus.set('error');
        this.connectionMessage.set('Error: No se pudo conectar a Firestore');
      }
    }
  }

  onCollectionSelected(name: string) {
    this.selectedCollection.set(name);
  }
}