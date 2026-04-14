//importa react, il file api e la funzione per controllare il token
import React, { useEffect, useState } from "react";
import api from "../api";
import { getToken } from "../token";

export default function Reviews() {
  //stato che contiene tutte le recensioni recuperate dal backend
  const [reviews, setReviews] = useState([]);
  //stato del form usato per inviare una nuova recensione
  const [form, setForm] = useState({ rating: 5, comment: "" });

  //questa funzione carica tutte le recensioni dal backend
  //e aggiorna la lista mostrata nella pagina.
  function loadReviews() {
    api.get("/reviews")
      .then((res) => setReviews(res.data))
      .catch((err) => console.error("Errore recensioni:", err));
  }

  //quando il componente viene caricato recupera subito le recensioni
  useEffect(() => {
    loadReviews();
  }, []);

  //Gestisce l'invio del form:
  //- controlla che l'utente sia loggato
  //- invia la recensione al backend
  //- resetta il form
  //- aggiorna la lista delle recensioni
  async function handleSubmit(e) {
    e.preventDefault();

    if (!getToken()) {
      alert("Devi fare il login");
      return;
    }

    try {
      await api.post("/reviews", form);
      setForm({ rating: 5, comment: "" });
      loadReviews();
    } catch (err) {
      alert(err.response?.data?.message || "Errore nel salvataggio recensione");
    }
  }

  return (
    <div className="container page">
      <div className="panel">
        <h2>Recensioni utenti</h2>
      {/* Form che permette all'utente di inserire una nuova recensione */}




        <form onSubmit={handleSubmit} className="form">
          <select
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: e.target.value })}
          >
            <option value="5">5 stelle</option>
            <option value="4">4 stelle</option>
            <option value="3">3 stelle</option>
            <option value="2">2 stelle</option>
            <option value="1">1 stella</option>
          </select>
          <textarea
            placeholder="Scrivi una recensione"
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
          />
          <button className="btn" type="submit">Invia recensione</button>
        </form>

        {/* Elenco delle recensioni già presenti */}
        <div className="list">
          {reviews.map((review) => (
            <div className="list-item" key={review.id}>
              <h3>{review.name}</h3>
              <p><strong>Voto:</strong> {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
              <p>{review.comment || "Nessun commento"}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
