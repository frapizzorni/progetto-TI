import React, { useState } from "react";
import api from "../api";
import { getToken } from "../token";

export default function CustomTrip() {
  //stato del form per la richiesta di viaggio personalizzato 
  const [form, setForm] = useState({
    destination: "",
    days: "",
    people: "",
    budget: "",
    notes: ""
  });

  //gestisce l'invio del form:
  //- controlla se l'utente è loggato
  //- invia i dati al backend
  //- svuota il form dopo l'invio
  async function handleSubmit(e) {
    e.preventDefault();

    if (!getToken()) {
      alert("Devi fare il login");
      return;
    }

    try {
      await api.post("/custom-trips", form);
      alert("Richiesta inviata");
      setForm({
        destination: "",
        days: "",
        people: "",
        budget: "",
        notes: ""
      });
    } catch (err) {
      alert(err.response?.data?.message || "Errore nell'invio richiesta");
    }
  }

  return (
    <div className="container page narrow">
      <div className="panel">
        <h2>Richiedi un viaggio personalizzato</h2>

        {/*form che permette all'utente di inviare una richiesta su misura*/}
        <form onSubmit={handleSubmit} className="form">
          <input
            type="text"
            placeholder="Destinazione desiderata"
            value={form.destination}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
          />
          <input
            type="number"
            placeholder="Giorni"
            value={form.days}
            onChange={(e) => setForm({ ...form, days: e.target.value })}
          />
          <input
            type="number"
            placeholder="Numero persone"
            value={form.people}
            onChange={(e) => setForm({ ...form, people: e.target.value })}
          />
          <input
            type="number"
            placeholder="Budget indicativo"
            value={form.budget}
            onChange={(e) => setForm({ ...form, budget: e.target.value })}
          />
          <textarea
            placeholder="Note aggiuntive"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <button className="btn" type="submit">Invia richiesta</button>
        </form>
      </div>
    </div>
  );
}
