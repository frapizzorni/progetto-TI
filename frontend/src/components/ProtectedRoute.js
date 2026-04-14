//importa react, il componente per reindirizzare e le funzioni che leggono il token utente
import React from "react";
import { Navigate } from "react-router-dom";
import { getToken, getUserFromToken } from "../token";

export default function ProtectedRoute({ children, admin = false }) {
  //recupera il token salvato e i dati dell'utente loggato
  const token = getToken();
  const user = getUserFromToken();

  //se non esiste un token, l'utente non è autenticato e viene rimandato alla pagina di login.
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  //se la rotta richiede permessi da admin ma l'utente non ha ruolo ADMIN, viene rimandato alla home.
  if (admin && user?.role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  //se tutti i controlli sono superati m
  return children;
}
