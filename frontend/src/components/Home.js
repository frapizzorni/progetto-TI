//importa react e il file api per comunicare con il backend 
import React, { useEffect, useState } from "react";
import api from "../api";

export default function Home() {
  //stato che conterrà i dati dell'agenzia recuperati nel backend
  const [agency, setAgency] = useState(null);

  //quando il componente viene caricato,
  //recupera le informazioni principali dell'agenzia dal backend.
  useEffect(() => {
    api.get("/agency")
      .then((res) => setAgency(res.data))
      .catch((err) => console.error("Errore agenzia:", err));
  }, []);

  return (
    <div className="container page">
      {/*sezione inizale di presentazione del sito*/}
      <section className="hero">
        <h1>Viaggi semplici da gestire, belli da vivere</h1>
        <p>
          Pacchetti standard, richieste personalizzate, shop del brand, supporto in chat
          e una dashboard personale unica.
        </p>
      </section>

      {/*sezione informativa con descrizione, servizi e contatti dell'agenzia*/}
      <section className="panel">
        <h2>Chi siamo</h2>
        <p>{agency?.description || "Caricamento informazioni agenzia..."}</p>

        <div className="grid two">
          <div>
            <h3>Servizi</h3>
            <ul>
              <li>Prenotazione pacchetti standard</li>
              <li>Richieste per viaggi personalizzati</li>
              <li>Chat di supporto</li>
              <li>Acquisto gadget del brand</li>
              <li>Recensioni utenti</li>
            </ul>
          </div>
          <div>
            <h3>Contatti</h3>
            <p><strong>Email:</strong> {agency?.email || "-"}</p>
            <p><strong>Telefono:</strong> {agency?.phone || "-"}</p>
            <p><strong>Indirizzo:</strong> {agency?.address || "-"}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
