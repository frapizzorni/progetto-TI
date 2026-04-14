//importa react, gli strumenti di navigazione e i file api per comunicare con il backend
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

export default function Register() {
  //permette di cambiare pagina dopo la registrazione
  const navigate = useNavigate();
  //stato del form di registrazione
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  //stato per mostrare gli eventuali errori
  const [error, setError] = useState("");
  //stato per mostrare il messaggio di successo
  const [ok, setOk] = useState("");

  //gestisce l'invio del form:
  //- invia i dati al backend
  //- mostra un messaggio di conferma
  //- dopo poco porta l'utente alla pagina di login

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setOk("");

    try {
      await api.post("/auth/register", form);
      setOk("Registrazione completata. Ora puoi fare login.");
      setTimeout(() => navigate("/login"), 1000);
    } catch (err) {
      setError(err.response?.data?.message || "Errore durante la registrazione");
    }
  }

  return (
    <div className="container page narrow">
      <div className="panel">
        <h2>Registrazione</h2>

        {/*mostra eventuali messaggi di errore o conferma*/}
        {error && <p className="error">{error}</p>}
        {ok && <p className="success">{ok}</p>}
         
        {/*form per creare un nuovo account*/} 
        <form onSubmit={handleSubmit} className="form">
          <input
            type="text"
            placeholder="Nome"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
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
          <button className="btn" type="submit">Registrati</button>
        </form>

        {/*link per chi ha già un account e vuole andare al login*/}
        <p className="mt">
          Hai già un account? <Link to="/login">Vai al login</Link>
        </p>
      </div>
    </div>
  );
}
