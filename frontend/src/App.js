//importa react, lo stato locale e i componenti del router
import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

//importa tutti i componenti usati nelle varie pagine del sito
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./components/Home";
import Login from "./components/Login";
import Register from "./components/Register";
import Packages from "./components/Packages";
import CustomTrip from "./components/CustomTrip";
import Reviews from "./components/Reviews";
import Shop from "./components/Shop";
import Chat from "./components/Chat";
import Dashboard from "./components/Dashboard";
import Admin from "./components/Admin";

export default function App() {
  //stato usato per forzare l'aggiornamento del componente Header quando cambia la situazione di login/logout
  const [authTick, setAuthTick] = useState(0);

  //questa funzione aggiorna authTick
  //e serve per ricaricare i dati legati all'autenticazione,
  //ad esempio dopo login o logout.
  function refreshAuth() {
    setAuthTick((value) => value + 1);
  }

  return (
    <BrowserRouter>
     {/*header sempre visibile in alto in tutte le pagine */}
      <Header refreshAuth={refreshAuth} key={authTick} />

      {/* definizione di tutte le rotte del sito */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/custom-trip" element={<CustomTrip />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/login" element={<Login refreshAuth={refreshAuth} />} />
        <Route path="/register" element={<Register />} />

        {/*rotta protetta: accessibile solo agli utenti loggati */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        {/*rotta protetta: accessibile solo agli utenti admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute admin={true}>
              <Admin />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
