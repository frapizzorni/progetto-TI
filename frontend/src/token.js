//restituisce il token salvato nel local storage
export function getToken() {
  return localStorage.getItem("token");
}

//salva il token nel localStorage. Se il token non esiste, lo rimuove.
export function setToken(token) {
  if (!token) {
    localStorage.removeItem("token");
    return;
  }
  localStorage.setItem("token", token);
}

//rimuove il token dal localStorage, ad esempio durante il logout
export function clearToken() {
  localStorage.removeItem("token");
}

//legge il token salvato e prova a ricavare i dati dell'utente.
//in questo modo il frontend può sapere chi è loggato
//e quale ruolo possiede, senza fare subito una richiesta al backend.
export function getUserFromToken() {
  const token = getToken();
  if (!token) return null;

  try {
    //estrae la parte centrale del token JWT, cioè il payload
    const payload = token.split(".")[1];
    //converte il payload 
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    //decodifica il payload e lo trasforma in un oggetto javascript
    return JSON.parse(atob(base64));
  } catch (error) {
    //se il token è sbagliato o non leggibile, restituisce null
    return null;
  }
}
