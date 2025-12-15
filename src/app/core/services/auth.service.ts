import { Injectable, signal } from '@angular/core';
import { GoogleAuthProvider, signInWithPopup, signOut, getAuth, User, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
    async login(email: string, password: string) {
      await signInWithEmailAndPassword(this.auth, email, password);
    }

    // Método de registro eliminado
  readonly user = signal<User | null>(null);
  private auth = getAuth();

  constructor() {
    this.auth.onAuthStateChanged(user => {
      console.log('[AuthService] Estado de usuario actualizado:', user);
      this.user.set(user);
    });
  }

  async loginWithGoogle() {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(this.auth, provider);
  }

  async logout() {
    await signOut(this.auth);
  }
}
