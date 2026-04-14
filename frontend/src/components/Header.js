//importa react, i componenti per la navigazione e le funzioni per gestire il token 
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { clearToken, getToken, getUserFromToken } from "../token";

export default function Header({ refreshAuth }) {
  //permette di cambiare la pagine via codice
  const navigate = useNavigate();
  //recupera il token salvato e i dati dell'utente loggato
  const token = getToken();
  const user = getUserFromToken();

  //Gestisce il logout:
  //- rimuove il token
  //- aggiorna lo stato di autenticazione
  //- riporta l'utente alla home
  function logout() {
    clearToken();
    refreshAuth();
    navigate("/");
  }

  return (
    <header className="header">
      <div className="container header-inner">
        {/*nome del sito cliccabile*/}
        <Link to="/" className="brand">P&P Tour Operator</Link>

        {/*menù di navigazione principale*/}
        <nav className="nav">
          <Link to="/">Home</Link>
          <Link to="/packages">Pacchetti</Link>
          <Link to="/custom-trip">Viaggio personalizzato</Link>
          <Link to="/reviews">Recensioni</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/chat">Chat</Link>

          {/*link visibili solo agli utenti autenticati*/}
          {token && <Link to="/dashboard">Dashboard</Link>}
          {/*link visibili solo agli admin*/}
          {user?.role === "ADMIN" && <Link to="/admin">Admin</Link>}

          {/*Se l'utente non è loggato mostra Login e Registrati.
          se invece è loggato mostra il pulsante Logout.*/}
          {!token ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Registrati</Link>
            </>
          ) : (
            <button className="btn small" onClick={logout}>Logout</button>
          )}
        </nav>
      </div>
    </header>
  );
}
