import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Configuração web pública já utilizada pelo Blogger. A segurança de escrita
// continua sendo responsabilidade das regras existentes do Realtime Database.
const firebaseConfig = {
  apiKey: "AIzaSyAeJrBDFj7et1gRYheS2lLZQYqdc_USjiw",
  authDomain: "decide-brasil.firebaseapp.com",
  databaseURL: "https://decide-brasil-default-rtdb.firebaseio.com",
  projectId: "decide-brasil",
  storageBucket: "decide-brasil.firebasestorage.app",
  messagingSenderId: "985799420045",
  appId: "1:985799420045:web:a97d04c75014d070915ac4",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const musicasAuth = getAuth(app);
export const musicasDb = getDatabase(app);
export const MUSICAS_PATH = "musicasParaMissa";
export const AGENDA_PATH = "agendaMissa";
