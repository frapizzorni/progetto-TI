//importa react e gli strumenti necessari per la chat 
import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import api from "../api";
import { getUserFromToken } from "../token";

//crea la connessione al server socket.io del backend
const socket = io("http://localhost:3001");

export default function Chat() {
  //stato del messaggio scritto dall'utente
  const [message, setMessage] = useState("");
  //stato che contiene tutti i messaggi nella chat
  const [messages, setMessages] = useState([]);
  //riferimento usato per scorrere automaticamente in fondo alla chat
  const bottomRef = useRef(null);
  //recupera i dati dell'utente dal token salvato
  const user = getUserFromToken();

  //quando il componente si carica:
  //- recupera la cronologia della chat dal backend
  //- si mette in ascolto dei nuovi messaggi ricevuti in tempo reale
  useEffect(() => {
    api.get("/chat/history")
      .then((res) => setMessages(res.data))
      .catch((err) => console.error("Errore cronologia chat:", err));

    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    //quando il componente viene chiuso, rimuove il listenerer della socket
    return () => {
      socket.off("receive_message");
    };
  }, []);

  //ogni volta che arriva un nuovo messaggio,
  //la chat scorre automaticamente verso il basso.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  //gestisce l'invio del messaggio:
  //- controlla che l'utente sia loggato
  //- evita l'invio di messaggi vuoti
  //- invia il messaggio al server tramite socket
  function handleSubmit(e) {
    e.preventDefault();

    if (!user) {
      alert("Devi fare il login");
      return;
    }

    if (!message.trim()) return;

    const data = {
      author: user.name,
      role: user.role,
      text: message,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    socket.emit("send_message", data);
    setMessage("");
  }

  return (
    <div className="container page">
      <div className="panel">
        <h2>Chat di supporto</h2>

        {/*area dove vengono mostrati tutti i messaggi della chat*/}
        <div className="chat-box">
          {messages.map((msg, index) => (
            <div key={index} className={`chat-message ${msg.role === "ADMIN" ? "admin" : ""}`}>
              <strong>{msg.author}</strong>
              <span className="chat-time">{msg.time}</span>
              <p>{msg.text}</p>
            </div>
          ))}
          <div ref={bottomRef}></div>
        </div>

        {/*form per scrivere e inviare un nuovo messaggio*/}
        <form onSubmit={handleSubmit} className="chat-form">
          <input
            type="text"
            placeholder="Scrivi un messaggio"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button className="btn" type="submit">Invia</button>
        </form>
      </div>
    </div>
  );
}
