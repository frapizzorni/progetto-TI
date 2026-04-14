//importa react, reactDOM, il componente principale dell'app e il file css globale
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./App.css";

//crea il punto di ingresso dell'app React collegandolo all'elemento con id "root" presente in index.html.
const root = ReactDOM.createRoot(document.getElementById("root"));

//renderizza il componente principale App.
//React.StrictMode serve durante lo sviluppo
//per evidenziare eventuali problemi nel codice.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
