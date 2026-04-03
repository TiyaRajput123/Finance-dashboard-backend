const { query, queryGet, queryRun } = require("../db");
const { recordSchema, recordUpdateSchema } = require("../utils/validators");

const createRecord = async (req, res) => {
  const data = recordSchema.parse(req.body);
  
  const result = await queryRun(
    "INSERT INTO records (amount, type, category, date, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)",
    [data.amount, data.type, data.category, data.date, data.notes || null, req.user.id]
  );

  res.status(201).json({ 
    message: "Record created successfully", 
    recordId: result.lastID 
  });
};

const getRecords = async (req, res) => {
  const { type, category, startDate, endDate, limit, offset } = req.query;
  
  let sql = "SELECT * FROM records WHERE 1=1";
  const params = [];

  if (type) {
    sql += " AND type = ?";
    params.push(type);
  }
  if (category) {
    sql += " AND category = ?";
    params.push(category);
  }
  if (startDate) {
    sql += " AND date >= ?";
    params.push(startDate);
  }
  if (endDate) {
    sql += " AND date <= ?";
    params.push(endDate);
  }

  sql += " ORDER BY date DESC";

  if (limit) {
    sql += " LIMIT ?";
    params.push(parseInt(limit));
    if (offset) {
      sql += " OFFSET ?";
      params.push(parseInt(offset));
    }
  }

  const records = await query(sql, params);
  res.json(records);
};

const getRecordById = async (req, res) => {
  const record = await queryGet("SELECT * FROM records WHERE id = ?", [req.params.id]);
  if (!record) return res.status(404).json({ error: "Record not found" });
  res.json(record);
};

const updateRecord = async (req, res) => {
  const data = recordUpdateSchema.parse(req.body);
  const { id } = req.params;

  const record = await queryGet("SELECT * FROM records WHERE id = ?", [id]);
  if (!record) return res.status(404).json({ error: "Record not found" });

  const amount = data.amount !== undefined ? data.amount : record.amount;
  const type = data.type !== undefined ? data.type : record.type;
  const category = data.category !== undefined ? data.category : record.category;
  const date = data.date !== undefined ? data.date : record.date;
  const notes = data.notes !== undefined ? data.notes : record.notes;

  await queryRun(
    "UPDATE records SET amount = ?, type = ?, category = ?, date = ?, notes = ? WHERE id = ?",
    [amount, type, category, date, notes, id]
  );

  res.json({ message: "Record updated successfully" });
};

const deleteRecord = async (req, res) => {
  const { id } = req.params;

  const record = await queryGet("SELECT * FROM records WHERE id = ?", [id]);
  if (!record) return res.status(404).json({ error: "Record not found" });

  await queryRun("DELETE FROM records WHERE id = ?", [id]);
  
  res.json({ message: "Record deleted successfully" });
};

module.exports = {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord
};
