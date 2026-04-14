import React, { useEffect, useState } from "react";

//importa axios configuarata per comunicare col backend
import api from "../api";

export default function Admin() {
  //stato per salvare i paccketti esistenti
  const [packages, setPackages] = useState([]);
  //stato per salvare le richieste di viaggio personalizzato
  const [customTrips, setCustomTrips] = useState([]);
  //stato del form usato per aggiungere un nuovo pacchetto
  const [form, setForm] = useState({
    title: "",
    destination: "",
    description: "",
    duration_days: "",
    price: ""
  });

  //questa funzione carica i dati principali della pagina admin:
  //- lista dei pacchetti
  //- lista delle richieste personalizzate
  function loadData() {
    api.get("/packages").then((res) => setPackages(res.data));
    api.get("/custom-trips").then((res) => setCustomTrips(res.data));
  }

  //al primo caricamento del componente recupera i dati dal backend
  useEffect(() => {
    loadData();
  }, []);

  //gestisce l'invio del form per creare un nuovo pacchetto.
  //se il salvataggio va bene, svuota il form e ricarica i dati.
  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await api.post("/packages", form);
      setForm({
        title: "",
        destination: "",
        description: "",
        duration_days: "",
        price: ""
      });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Errore nel salvataggio pacchetto");
    }
  }

  //elimina un pacchetto tramite il suo id e aggiorna la lista dopo l'eliminazione.
  async function deletePackage(id) {
    try {
      await api.delete(`/packages/${id}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Errore nell'eliminazione");
    }
  }

  return (
    <div className="container page">
      <h2>Area admin</h2>

      {/*sezione principale con form di inserimento e lista pacchetti*/}
      <div className="grid two">
        <div className="panel">
          <h3>Aggiungi pacchetto</h3>
          {/*form per creare un pacchetto viaggio*/}
          <form onSubmit={handleSubmit} className="form">
            <input
              type="text"
              placeholder="Titolo"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <input
              type="text"
              placeholder="Destinazione"
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
            />
            <textarea
              placeholder="Descrizione"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <input
              type="number"
              placeholder="Durata giorni"
              value={form.duration_days}
              onChange={(e) => setForm({ ...form, duration_days: e.target.value })}
            />
            <input
              type="number"
              placeholder="Prezzo"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <button className="btn" type="submit">Salva pacchetto</button>
          </form>
        </div>

        <div className="panel">
          <h3>Pacchetti esistenti</h3>
          {/*elenco dei pacchetti presenti nel database*/}
          <div className="list">
            {packages.map((item) => (
              <div className="list-item" key={item.id}>
                <strong>{item.title}</strong>
                <p>{item.destination} - {Number(item.price).toFixed(2)} €</p>
                <button className="btn danger small" onClick={() => deletePackage(item.id)}>
                  Elimina
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel mt-lg">
        {/*sezione per le richieste di viaggio personalizzato degli utenti*/}
        <h3>Richieste viaggio personalizzato</h3>
        <div className="list">
          {customTrips.map((item) => (
            <div className="list-item" key={item.id}>
              <strong>{item.user_name} ({item.email})</strong>
              <p>Destinazione: {item.destination}</p>
              <p>{item.days} giorni - {item.people} persone - Budget: {item.budget || "non indicato"} €</p>
              <p>{item.notes || "Nessuna nota"}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
