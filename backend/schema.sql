CREATE DATABASE IF NOT EXISTS agenzia_viaggi;
USE agenzia_viaggi;

DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS cart;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS custom_trips;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS packages;
DROP TABLE IF EXISTS agency;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE agency (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  email VARCHAR(120) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  address VARCHAR(200) NOT NULL
);

CREATE TABLE packages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  destination VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  duration_days INT NOT NULL,
  price DECIMAL(10,2) NOT NULL
);

CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  package_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
);

CREATE TABLE custom_trips (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  destination VARCHAR(120) NOT NULL,
  days INT NOT NULL,
  people INT NOT NULL,
  budget DECIMAL(10,2) NULL,
  notes TEXT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'IN ATTESA',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  rating INT NOT NULL,
  comment TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL
);

CREATE TABLE cart (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_name VARCHAR(120) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'USER',
  text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO agency (title, description, email, phone, address) VALUES
(
  'P&P Tour Operator',
  'Siamo un''agenzia viaggi semplice e dinamica. Organizziamo pacchetti standard, raccogliamo richieste per viaggi personalizzati, vendiamo gadget del brand e offriamo una chat di supporto rapida.',
  'info@pptouroperator.it',
  '0521 112233',
  'Parma, Via Esempio 10'
);

INSERT INTO packages (title, destination, description, duration_days, price) VALUES
('Weekend a Roma', 'Roma', 'Tre giorni tra centro storico, monumenti e cucina tipica.', 3, 299.00),
('Parigi Classica', 'Parigi', 'Quattro giorni tra musei, tour guidato e crociera sulla Senna.', 4, 499.00),
('New York Express', 'New York', 'Cinque giorni per vedere i punti principali della città.', 5, 899.00);

INSERT INTO products (name, price) VALUES
('Borraccia P&P', 15.00),
('Maglietta P&P', 25.00),
('Portachiavi P&P', 8.00);
