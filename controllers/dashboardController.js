const { query, queryGet } = require("../db");

const getDashboardSummary = async (req, res) => {
  // Total income
  const incomeResult = await queryGet("SELECT SUM(amount) as total FROM records WHERE type = 'INCOME'");
  const totalIncome = incomeResult.total || 0;

  // Total expenses
  const expenseResult = await queryGet("SELECT SUM(amount) as total FROM records WHERE type = 'EXPENSE'");
  const totalExpenses = expenseResult.total || 0;

  // Net balance
  const netBalance = totalIncome - totalExpenses;

  // Category-wise totals
  const categoryTotals = await query(`
    SELECT category, type, SUM(amount) as total 
    FROM records 
    GROUP BY category, type
  `);

  // Recent activity (Last 5 records)
  const recentActivity = await query("SELECT * FROM records ORDER BY date DESC, id DESC LIMIT 5");

  res.json({
    summary: {
      totalIncome,
      totalExpenses,
      netBalance
    },
    categoryTotals,
    recentActivity
  });
};

module.exports = {
  getDashboardSummary
};
