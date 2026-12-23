import { signOut } from 'firebase/auth';
import { auth } from '@/config/firebase';
import { stopCollections } from '@/data/collection';

export function logOut() {
    stopCollections();
    return signOut(auth);
}
