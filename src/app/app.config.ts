
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';

import { routes } from './app.routes';

const firebaseConfig = {
  apiKey: "AIzaSyBTspmqigoz37INYDN05G4X-HSBTmIkwYA",
  authDomain: "datosf1.firebaseapp.com",
  projectId: "datosf1",
  storageBucket: "datosf1.appspot.com",
  messagingSenderId: "769687581011",
  appId: "1:769687581011:web:1c53d545fbd8d457ac71a6"
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideFirestore(() => getFirestore())
  ]
};
