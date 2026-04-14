//importa react e i file api per comunicare con il backend
import React, { useEffect, useState } from "react";
import api from "../api";

export default function Dashboard() {
  //stato per salvare le prenotazioni dell'utente
  const [bookings, setBookings] = useState([]);
  //stato per salvare i prodotti presenti nel carrello
  const [cart, setCart] = useState([]);
  //stato per salvare le richieste di viaggio personalizzato dell'utente
  const [customTrips, setCustomTrips] = useState([]);

  //quando il componente viene caricato:
  //- recupera le prenotazioni
  //- recupera il carrello
  //- recupera le richieste personalizzate dell'utente
  useEffect(() => {
    api.get("/bookings").then((res) => setBookings(res.data));
    api.get("/cart").then((res) => setCart(res.data));
    api.get("/custom-trips/mine").then((res) => setCustomTrips(res.data));
  }, []);

  //calcola il totale del prodotti presenti nel carrello
  const totalCart = cart.reduce((sum, item) => sum + Number(item.price), 0);

  return (
    <div className="container page">
      <h2>Dashboard utente</h2>

      {/*sezione con prenotazione carrello*/}
      <div className="grid two">
        <div className="panel">
          <h3>Prenotazioni</h3>
          <div className="list">
            {bookings.length === 0 && <p>Nessuna prenotazione.</p>}
            {bookings.map((item) => (
              <div className="list-item" key={item.id}>
                <strong>{item.title}</strong>
                <p>{Number(item.price).toFixed(2)} €</p>
                <p>Stato: {item.status}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <h3>Carrello gadget</h3>
          <div className="list">
            {cart.length === 0 && <p>Carrello vuoto.</p>}
            {cart.map((item) => (
              <div className="list-item" key={item.id}>
                <strong>{item.name}</strong>
                <p>{Number(item.price).toFixed(2)} €</p>
              </div>
            ))}
          </div>
          <p><strong>Totale:</strong> {totalCart.toFixed(2)} €</p>
        </div>
      </div>

      {/*sezione dedicata alle richieste di viaggio personalizzato*/}
      <div className="panel mt-lg">
        <h3>Richieste viaggio personalizzato</h3>
        <div className="list">
          {customTrips.length === 0 && <p>Nessuna richiesta inviata.</p>}
          {customTrips.map((item) => (
            <div className="list-item" key={item.id}>
              <strong>{item.destination}</strong>
              <p>{item.days} giorni - {item.people} persone</p>
              <p>Budget: {item.budget ? `${item.budget} €` : "non indicato"}</p>
              <p>Stato: {item.status}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
