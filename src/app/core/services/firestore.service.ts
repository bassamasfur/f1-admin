import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

@Injectable({ providedIn: 'root' })
export class FirestoreService {
  private firestore = getFirestore();

  async checkConnection(): Promise<boolean> {
    const user = getAuth().currentUser;
    if (!user) {
      console.warn('[FirestoreService] checkConnection: Usuario no autenticado, consulta cancelada.');
      return false;
    }
    try {
      await getDocs(collection(this.firestore, 'annee_consecutive'));
      return true;
    } catch (error) {
      console.error('[FirestoreService] checkConnection: Error en consulta Firestore', error);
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
