import { initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: "AIzaSyBTspmqigoz37INYDN05G4X-HSBTmIkwYA",
  authDomain: "datosf1.firebaseapp.com",
  projectId: "datosf1",
  storageBucket: "datosf1.appspot.com",
  messagingSenderId: "769687581011",
  appId: "1:769687581011:web:1c53d545fbd8d457ac71a6"
};

initializeApp(firebaseConfig);
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
