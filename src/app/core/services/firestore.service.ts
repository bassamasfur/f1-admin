import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

@Injectable({ providedIn: 'root' })
export class FirestoreService {
  private firebaseConfig = {
    apiKey: "AIzaSyBTspmqigoz37INYDN05G4X-HSBTmIkwYA",
    authDomain: "datosf1.firebaseapp.com",
    projectId: "datosf1",
    storageBucket: "datosf1.appspot.com",
    messagingSenderId: "769687581011",
    appId: "1:769687581011:web:1c53d545fbd8d457ac71a6"
  };

  private app = initializeApp(this.firebaseConfig);
  private firestore = getFirestore(this.app);

  async checkConnection(): Promise<boolean> {
    try {
      await getDocs(collection(this.firestore, 'annee_consecutive'));
      return true;
    } catch {
      return false;
    }
  }

  getCollectionData<T>(name: string): Observable<T[]> {
    const colRef = collection(this.firestore, name);
    return from(getDocs(colRef).then(snapshot =>
      snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as T)
    ));
  }

  async addDoc(collectionName: string, data: any): Promise<void> {
    const { addDoc, collection } = await import('firebase/firestore');
    await addDoc(collection(this.firestore, collectionName), data);
  }

  async updateDoc(collectionName: string, docId: string, data: any): Promise<void> {
    const { doc, updateDoc } = await import('firebase/firestore');
    await updateDoc(doc(this.firestore, collectionName, docId), data);
  }
}
