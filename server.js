// server.js
import express from 'express';
import cors from 'cors';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { nanoid } from 'nanoid';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// ====== HELPERS FOR __dirname ======
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ====== INIT APP ======
const app = express();
const PORT = 3000;

// ====== MIDDLEWARE ======
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// ====== DATABASE SETUP ======
const dbFile = path.join(__dirname, 'db.json');
const defaultData = { sales: [], expenses: [], debtors: [] };

// Ensure file exists
if (!fs.existsSync(dbFile)) fs.writeFileSync(dbFile, JSON.stringify(defaultData, null, 2));

// Pass defaultData directly to Low
const adapter = new JSONFile(dbFile);
const db = new Low(adapter, defaultData);
await db.read();

// ====== ROUTES ======

// GET all data
app.get('/api/data', async (req, res) => {
  await db.read();
  res.json(db.data);
});

// ADD SALE
app.post('/api/sales', async (req, res) => {
  const { customer, qty, total, paid } = req.body;
  const unit = qty ? total / qty : 0;
  const owing = total - paid;

  const newSale = { id: nanoid(), customer, qty, total, paid, unit, owing, date: new Date().toISOString() };
  db.data.sales.push(newSale);
  await db.write();
  res.json(newSale);
});

// ADD EXPENSE
app.post('/api/expenses', async (req, res) => {
  const { type, desc, amount, paidTo } = req.body;
  const newExpense = { id: nanoid(), type, desc, amount, paidTo, date: new Date().toISOString() };
  db.data.expenses.push(newExpense);
  await db.write();
  res.json(newExpense);
});

// ADD DEBTOR
app.post('/api/debtors', async (req, res) => {
  const { customer, owing, totalPaid } = req.body;
  const newDebtor = { id: nanoid(), customer, owing, totalPaid };
  db.data.debtors.push(newDebtor);
  await db.write();
  res.json(newDebtor);
});

// START SERVER
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
