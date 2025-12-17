import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, query, where, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBR6h_7bbFtlJf-B5BAcx582_T-Y6c5Koc",
  authDomain: "chat-52bcd.firebaseapp.com",
  projectId: "chat-52bcd",
  storageBucket: "chat-52bcd.firebasestorage.app",
  messagingSenderId: "750144130480",
  appId: "1:750144130480:web:1d277781e595ec02d39a75"
};

// Init
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// DOM
const setup = document.getElementById('setup');
const appBox = document.getElementById('app');
const chatBox = document.getElementById('chat');
const messages = document.getElementById('messages');

const enterBtn = document.getElementById('enterBtn');
const usernameInput = document.getElementById('username');
const searchBtn = document.getElementById('searchBtn');
const search = document.getElementById('search');
const results = document.getElementById('results');
const msg = document.getElementById('msg');
const sendBtn = document.getElementById('sendBtn');

let currentUser = null;
let currentChatId = null;

// 🔐 AUTH — correct way
signInAnonymously(auth);

onAuthStateChanged(auth, user => {
  if (user) {
    currentUser = user;
    enterBtn.disabled = false;
    enterBtn.textContent = 'Enter';
  }
});

// Username submit
enterBtn.onclick = async () => {
  const username = usernameInput.value.trim().toLowerCase();
  if (!username) return alert('Enter username');

  const q = query(collection(db, 'users'), where('username', '==', username));
  const snap = await getDocs(q);
  if (!snap.empty) return alert('Username already taken');

  await addDoc(collection(db, 'users'), {
    uid: currentUser.uid,
    username,
    createdAt: serverTimestamp()
  });

  setup.classList.add('hidden');
  appBox.classList.remove('hidden');
};

// Search
searchBtn.onclick = async () => {
  results.innerHTML = '';
  const q = query(collection(db, 'users'), where('username', '==', search.value.trim().toLowerCase()));
  const snap = await getDocs(q);

  snap.forEach(doc => {
    const btn = document.createElement('button');
    btn.textContent = 'Chat';
    btn.onclick = () => startChat(doc.data().uid);
    results.appendChild(btn);
  });
};

function startChat(otherUid) {
  chatBox.classList.remove('hidden');
  currentChatId = [currentUser.uid, otherUid].sort().join('_');

  onSnapshot(collection(db, 'chats', currentChatId, 'messages'), snap => {
    messages.innerHTML = '';
    snap.forEach(d => {
      const div = document.createElement('div');
      div.className = d.data().uid === currentUser.uid ? 'me' : 'other';
      div.textContent = d.data().text;
      messages.appendChild(div);
    });
    messages.scrollTop = messages.scrollHeight;
  });
}

sendBtn.onclick = async () => {
  if (!msg.value || !currentChatId) return;

  await addDoc(collection(db, 'chats', currentChatId, 'messages'), {
    uid: currentUser.uid,
    text: msg.value,
    time: serverTimestamp()
  });

  msg.value = '';
};

// Emoji
Array.from(document.querySelectorAll('.emoji')).forEach(b => {
  b.onclick = () => msg.value += b.textContent;
});