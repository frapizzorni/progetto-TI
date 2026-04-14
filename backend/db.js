//importa mysql2 in versione promise, così da poter usare asyinc/await nelle query
const mysql = require("mysql2/promise");


//Crea un pool di connessioni al database.
//Invece di aprire una nuova connessione ogni volta,
//il server riutilizza quelle già disponibili.
const pool = mysql.createPool({
  //dati di connessione letti dal file .env
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "agenzia_viaggi",
  //impostazioni del pool
  waitForConnections: true,
  connectionLimit: 10
});

//esporta il pool per poterlo usare negli altri file del backend
module.exports = pool;
