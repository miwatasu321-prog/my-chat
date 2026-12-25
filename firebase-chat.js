import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCE8FUhEryyvfHOtEls_DI11z6fV4fUQEs",
  authDomain: "my-chat-c80e3.firebaseapp.com",
  projectId: "my-chat-c80e3",
  storageBucket: "my-chat-c80e3.firebasestorage.app",
  messagingSenderId: "575868192427",
  appId: "1:575868192427:web:c295b3db1e1c419d8159ee"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 匿名サインイン完了を待つ
export function initAuth() {
  return new Promise((resolve, reject) => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        unsub();
        resolve(user);
        return;
      }
      try {
        const cred = await signInAnonymously(auth);
        unsub();
        resolve(cred.user);
      } catch (err) {
        unsub();
        reject(err);
      }
    });
  });
}

// メッセージ送信（Firestoreルールに合わせて text / name / myKey を含める）
export async function sendMessage({ roomId, text, name, myKey }) {
  const trimmed = String(text ?? "").trim();
  if (!trimmed) return;
  await initAuth();
  await addDoc(collection(db, "rooms", roomId, "messages"), {
    text: trimmed,
    name: String(name ?? "").trim() || "匿名",
    myKey: String(myKey ?? ""),
    createdAt: serverTimestamp()
  });
}

export function subscribeMessages(roomId, callback, maxCount = 50) {
  const q = query(
    collection(db, "rooms", roomId, "messages"),
    orderBy("createdAt", "desc"),
    limit(maxCount)
  );
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })).reverse();
    callback(items);
  });
}
