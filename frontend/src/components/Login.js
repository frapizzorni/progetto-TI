//importa react, gli strumenti di navigazione e le funzioni utili per login e token
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";
import { setToken } from "../token";

export default function Login({ refreshAuth }) {
  //permette di cambiare pagina dopo il login
  const navigate = useNavigate();
  //stato del form di login
  const [form, setForm] = useState({ email: "", password: "" });
  //stato per mostrare eventuali errori 
  const [error, setError] = useState("");

  //gestisce l'invio del form:
  //- invia email e password al backend
  //- salva il token ricevuto
  //- aggiorna lo stato di autenticazione
  //- porta l'utente alla dashboard
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      const res = await api.post("/auth/login", form);
      setToken(res.data.token);
      refreshAuth();
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Errore durante il login");
    }
  }

  return (
    <div className="container page narrow">
      <div className="panel">
        <h2>Login</h2>

        {/*mostra messaggio di errore se il login fallisce*/}
        {error && <p className="error">{error}</p>}

        {/*form per accedere con email e password*/}
        <form onSubmit={handleSubmit} className="form">
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button className="btn" type="submit">Accedi</button>
        </form>

        {/*link per andare alla pagina di registrazione*/}
        <p className="mt">
          Non hai un account? <Link to="/register">Registrati</Link>
        </p>
      </div>
    </div>
  );
}
