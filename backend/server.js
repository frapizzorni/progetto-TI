//carica le variabili d'ambiente dal file .env
require("dotenv").config();

//moduli principali usati dal server
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db");

//creazione dell'app express, del server HTTP e di socket.io
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000"
  }
});

// Middleware generali:
// - cors permette al frontend di parlare con il backend
// - express.json permette di leggere i dati JSON inviati dal frontend
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

//Questa funzione crea un token JWT da inviare al frontend dopo il login.
//Dentro il token vengono salvati i dati essenziali dell'utente:
//id, nome e ruolo.
function createToken(user) {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      role: user.role
    },
    process.env.JWT_SECRET || "chiave-semplice",
    { expiresIn: "1d" }
  );
}

//Middleware di autenticazione:
//controlla che nella richiesta ci sia un token valido.
//Se il token è corretto, salva i dati dell'utente in req.user.
function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: "Token mancante" });
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ message: "Formato token non valido" });
  }

  try {
    const decoded = jwt.verify(parts[1], process.env.JWT_SECRET || "chiave-semplice");
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Token non valido" });
  }
}

//Middleware che blocca l'accesso agli utenti normali e permette di continuare solo agli admin.
function adminOnly(req, res, next) {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Accesso negato" });
  }
  next();
}

// AUTH: registrazione + login utenti
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Nome, email e password sono obbligatori" });
  }

  try {
    //controlla se l'email è già presente
    const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "Email già registrata" });
    }

    //cripta la password prima di salvarla
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'USER')",
      [name, email, hashedPassword]
    );

    res.status(201).json({ message: "Registrazione completata" });
  } catch (error) {
    console.error("Errore register:", error);
    res.status(500).json({ message: "Errore durante la registrazione" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email e password sono obbligatorie" });
  }

  try {
    //cerca l'utente e confronta la password inserita con quella salvata
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    const user = rows[0];

    if (!user) {
      return res.status(401).json({ message: "Credenziali errate" });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: "Credenziali errate" });
    }

    //se il login va bene restituisce il token
    const token = createToken(user);
    res.json({ token });
  } catch (error) {
    console.error("Errore login:", error);
    res.status(500).json({ message: "Errore durante il login" });
  }
});

//AGENCY: dati base dell'agenzia
app.get("/api/agency", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM agency LIMIT 1");
    res.json(rows[0] || null);
  } catch (error) {
    console.error("Errore agency:", error);
    res.status(500).json({ message: "Errore nel recupero dati agenzia" });
  }
});

//PACKAGES: gestione pacchetti viaggio
app.get("/api/packages", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM packages ORDER BY id DESC");
    res.json(rows);
  } catch (error) {
    console.error("Errore packages:", error);
    res.status(500).json({ message: "Errore nel recupero pacchetti" });
  }
});

//solo gli admin possono creare nuovi pacchetti
app.post("/api/packages", auth, adminOnly, async (req, res) => {
  const { title, destination, description, duration_days, price } = req.body;

  if (!title || !destination || !description || !duration_days || !price) {
    return res.status(400).json({ message: "Tutti i campi sono obbligatori" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO packages (title, destination, description, duration_days, price) VALUES (?, ?, ?, ?, ?)",
      [title, destination, description, duration_days, price]
    );

    res.status(201).json({ message: "Pacchetto creato", id: result.insertId });
  } catch (error) {
    console.error("Errore creazione pacchetto:", error);
    res.status(500).json({ message: "Errore nella creazione pacchetto" });
  }
});

//solo gli admin possono elimnare pacchetti
app.delete("/api/packages/:id", auth, adminOnly, async (req, res) => {
  try {
    await db.query("DELETE FROM packages WHERE id = ?", [req.params.id]);
    res.json({ message: "Pacchetto eliminato" });
  } catch (error) {
    console.error("Errore delete pacchetto:", error);
    res.status(500).json({ message: "Errore nell'eliminazione pacchetto" });
  }
});

//BOOKINGS: prenotazione dei pacchetti
app.post("/api/bookings", auth, async (req, res) => {
  const { package_id } = req.body;

  if (!package_id) {
    return res.status(400).json({ message: "package_id obbligatorio" });
  }

  try {
    //controlla che il pacchetto esista prima di creare la prenotazione
    const [packages] = await db.query("SELECT * FROM packages WHERE id = ?", [package_id]);
    const selectedPackage = packages[0];

    if (!selectedPackage) {
      return res.status(404).json({ message: "Pacchetto non trovato" });
    }

    const [result] = await db.query(
      "INSERT INTO bookings (user_id, package_id, title, price, status) VALUES (?, ?, ?, ?, 'PENDING')",
      [req.user.id, selectedPackage.id, selectedPackage.title, selectedPackage.price]
    );

    res.status(201).json({ message: "Prenotazione inviata", id: result.insertId });
  } catch (error) {
    console.error("Errore booking:", error);
    res.status(500).json({ message: "Errore nella prenotazione" });
  }
});

//mostra solo le prenotazioni dell'utente loggato
app.get("/api/bookings", auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, title, price, status, created_at FROM bookings WHERE user_id = ? ORDER BY id DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    console.error("Errore lettura bookings:", error);
    res.status(500).json({ message: "Errore nel recupero prenotazioni" });
  }
});

//CUSTOM TRIPS: richieste di viaggio personalizzato
app.post("/api/custom-trips", auth, async (req, res) => {
  const { destination, days, people, budget, notes } = req.body;

  if (!destination || !days || !people) {
    return res.status(400).json({ message: "Destinazione, giorni e persone sono obbligatori" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO custom_trips (user_id, destination, days, people, budget, notes, status) VALUES (?, ?, ?, ?, ?, ?, 'IN ATTESA')",
      [req.user.id, destination, days, people, budget || null, notes || null]
    );

    res.status(201).json({ message: "Richiesta personalizzata inviata", id: result.insertId });
  } catch (error) {
    console.error("Errore custom trip:", error);
    res.status(500).json({ message: "Errore nell'invio richiesta" });
  }
});

//mostra all'utente solo le sue richieste
app.get("/api/custom-trips/mine", auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, destination, days, people, budget, notes, status, created_at FROM custom_trips WHERE user_id = ? ORDER BY id DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    console.error("Errore custom trips user:", error);
    res.status(500).json({ message: "Errore nel recupero richieste personalizzate" });
  }
});

//l'admin può vedere tutte le richieste con i dati dell'utente
app.get("/api/custom-trips", auth, adminOnly, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT ct.id, u.name AS user_name, u.email, ct.destination, ct.days, ct.people, ct.budget, ct.notes, ct.status, ct.created_at
      FROM custom_trips ct
      JOIN users u ON u.id = ct.user_id
      ORDER BY ct.id DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error("Errore custom trips admin:", error);
    res.status(500).json({ message: "Errore nel recupero richieste admin" });
  }
});

//REVIEWS: recensioni degli utenti
app.get("/api/reviews", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.id, r.rating, r.comment, r.created_at, u.name
      FROM reviews r
      JOIN users u ON u.id = r.user_id
      ORDER BY r.id DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error("Errore reviews:", error);
    res.status(500).json({ message: "Errore nel recupero recensioni" });
  }
});

//solo utenti autenticati possono lasciare recensioni
app.post("/api/reviews", auth, async (req, res) => {
  const { rating, comment } = req.body;

  if (!rating) {
    return res.status(400).json({ message: "Il voto è obbligatorio" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO reviews (user_id, rating, comment) VALUES (?, ?, ?)",
      [req.user.id, rating, comment || null]
    );
    res.status(201).json({ message: "Recensione salvata", id: result.insertId });
  } catch (error) {
    console.error("Errore review:", error);
    res.status(500).json({ message: "Errore nel salvataggio recensione" });
  }
});

//PRODUCTS + CART: prodotti e carrello utenti
app.get("/api/products", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM products ORDER BY id ASC");
    res.json(rows);
  } catch (error) {
    console.error("Errore products:", error);
    res.status(500).json({ message: "Errore nel recupero prodotti" });
  }
});

//aggiungi un prodotto al carrello dell'utente autenticato
app.post("/api/cart", auth, async (req, res) => {
  const { product_id } = req.body;

  if (!product_id) {
    return res.status(400).json({ message: "product_id obbligatorio" });
  }

  try {
    const [products] = await db.query("SELECT * FROM products WHERE id = ?", [product_id]);
    const product = products[0];

    if (!product) {
      return res.status(404).json({ message: "Prodotto non trovato" });
    }

    const [result] = await db.query(
      "INSERT INTO cart (user_id, product_id, name, price) VALUES (?, ?, ?, ?)",
      [req.user.id, product.id, product.name, product.price]
    );

    res.status(201).json({ message: "Prodotto aggiunto al carrello", id: result.insertId });
  } catch (error) {
    console.error("Errore cart add:", error);
    res.status(500).json({ message: "Errore nell'aggiunta al carrello" });
  }
});

//mostra il carrello dell'utente loggato
app.get("/api/cart", auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, price, created_at FROM cart WHERE user_id = ? ORDER BY id DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    console.error("Errore cart read:", error);
    res.status(500).json({ message: "Errore nel recupero carrello" });
  }
});

//CHAT: chat in tempo reale con socket.io
app.get("/api/chat/history", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, user_name AS author, role, text,
      DATE_FORMAT(created_at, '%H:%i') AS time
      FROM messages
      ORDER BY id ASC
      LIMIT 50
    `);
    res.json(rows);
  } catch (error) {
    console.error("Errore cronologia chat:", error);
    res.status(500).json({ message: "Errore nel recupero chat" });
  }
});

// Quando arriva un nuovo messaggio dalla chat:
// 1. lo salva nel database
// 2. lo invia in tempo reale a tutti i client collegati
io.on("connection", (socket) => {
  socket.on("send_message", async (messageData) => {
    try {
      await db.query(
        "INSERT INTO messages (user_name, role, text) VALUES (?, ?, ?)",
        [messageData.author, messageData.role, messageData.text]
      );

      io.emit("receive_message", messageData);
    } catch (error) {
      console.error("Errore salvataggio messaggio:", error);
    }
  });
});

//START: avvio del server
//rotta base di test
app.get("/", (req, res) => {
  res.json({ message: "Backend agenzia viaggi attivo" });
});

//avvia il server sulla porta definta nel file .env oppure sulla porta 3001
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server attivo su http://localhost:${PORT}`);
});
