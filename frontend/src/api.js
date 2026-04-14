//importa axios per fare richieste HTTP al backend
import axios from "axios";
import { getToken } from "./token";

//crea un'istanza personalizzata di axios.
//tutte le richieste fatte con questo file useranno
//come base l'indirizzo del backend.
const api = axios.create({
  baseURL: "http://localhost:3001/api"
});

//interceptor che viene eseguito prima di ogni richiesta:
//controlla se esiste un token salvato e,
//se presente, lo inserisce nell'header Authorization.
//in questo modo le rotte protette del backend
//riconoscono l'utente autenticato.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


//esporta l'istanza api per usarla in tutto il frontend
export default api;
