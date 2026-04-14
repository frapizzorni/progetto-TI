//importa react, il file api e la funzione per controllare il token
import React, { useEffect, useState } from "react";
import api from "../api";
import { getToken } from "../token";

export default function Packages() {
  //stato che contiene tutti i pacchetti viaggio recuperati dal backend
  const [packages, setPackages] = useState([]);

  //quando il componente viene caricato,
  //recupera dal backend la lista dei pacchetti disponibili.
  useEffect(() => {
    api.get("/packages")
      .then((res) => setPackages(res.data))
      .catch((err) => console.error("Errore pacchetti:", err));
  }, []);

  //gestisce la prenotazione di un pacchetto:
  //- controlla che l'utente sia loggato
  //- invia la richiesta di prenotazione al backend
  async function handleBooking(packageId) {
    if (!getToken()) {
      alert("Devi fare il login");
      return;
    }

    try {
      await api.post("/bookings", { package_id: packageId });
      alert("Prenotazione inviata");
    } catch (err) {
      alert(err.response?.data?.message || "Errore nella prenotazione");
    }
  }

  //questa funzione associa un'immagine al pacchetto in base alla destinazione del viaggio.
  const getTripImage = (trip) => {
    const destination = trip.destination?.toLowerCase() || "";

    if (destination.includes("parigi")) return "/images/parigi3.jpg";
    if (destination.includes("new york")) return "/images/new york1.jpg";
    if (destination.includes("roma")) return "/images/roma2.jpg";
  }

  return (
    <div className="container page">
      <h2>I nostri pacchetti</h2>

      {/*griglia che mostra tutti i pacchetti disponibili*/}
      <div className="grid cards">
        {packages.map((item) => (
          <div className="panel card" key={item.id}>
            <h3>{item.title}</h3>
            {/*immagine del viaggio associata alla destinazione*/}
            <img
              src={getTripImage(item)}
              alt={item.title}
              style={{
                width: "100%",
                height: "200px",
                objectFit: "cover",
                borderRadius: "10px",
                margin: "12px 0"
              }}
            />
            {/*informazioni principali del pacchetto*/}
            <p><strong>Destinazione:</strong> {item.destination}</p>
            <p>{item.description}</p>
            <p><strong>Durata:</strong> {item.duration_days} giorni</p>
            <p className="price">{Number(item.price).toFixed(2)} €</p>
            {/*pulsante per prenotare il pacchetto*/}
            <button className="btn" onClick={() => handleBooking(item.id)}>
              Prenota
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
