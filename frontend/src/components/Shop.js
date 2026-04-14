//importa react e il file api e la funzione per controllare il token
import React, { useEffect, useState } from "react";
import api from "../api";
import { getToken } from "../token";

export default function Shop() {
  //stato che contiene tutti i prodotti recuperati dal backend
  const [products, setProducts] = useState([]);

  //quando il componente viene caricato,
  //recupera dal backend la lista dei prodotti disponibili nello shop.
  useEffect(() => {
    api.get("/products")
      .then((res) => setProducts(res.data))
      .catch((err) => console.error("Errore prodotti:", err));
  }, []);

  //gestisce l'aggiunta di un prodotto al carrello:
  //- controlla che l'utente sia loggato
  //- invia il prodotto scelto al backend
  async function addToCart(productId) {
    if (!getToken()) {
      alert("Devi fare il login");
      return;
    }

    try {
      await api.post("/cart", { product_id: productId });
      alert("Prodotto aggiunto al carrello");
    } catch (err) {
      alert(err.response?.data?.message || "Errore nell'aggiunta al carrello");
    }
  }
    
  //questa funzione associa un'immagine al prodotto
  //in base al nome del gadget.
    const getProductImage = (product) => {
    const name = product.name.toLowerCase() || "";

    if (name.includes("borraccia")) return "/images/borraccia.png";
    if (name.includes("maglietta")) return "/images/maglietta.png";
    if (name.includes("portachiavi")) return "/images/portachiavi.png";
  }

  return (
    <div className="container page">
      <h2>Shop gadget</h2>

      {/* griglia che mostra tutti i prodotti disponibili */}
      <div className="grid cards">
        {products.map((product) => (
          <div className="panel card" key={product.id}>
            <h3>{product.name}</h3>
            {/* immagine del prodotto */}
            <img
              src={getProductImage(product)}
              alt={product.name}
              style={{
                width: "80%",
                height: "220px",
                objectFit: "cover",
                borderRadius: "10px",
                margin: "12px 0"
              }}
            />
            {/* prezzo e pulsante per aggiungere il prodotto al carrello */}
            <p className="price">{Number(product.price).toFixed(2)} €</p>
            <button className="btn" onClick={() => addToCart(product.id)}>
              Aggiungi al carrello
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
