const Record = require('../models/record.model');

// @desc    Get overall financial summary
// @route   GET /api/summary/overview
// @access  Private (all authenticated users)
exports.getOverview = async (req, res) => {
  try {
    const summary = await Record.aggregate([
      {
        $match: { isDeleted: false }
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    const result = {
      totalIncome: 0,
      totalExpense: 0,
      netBalance: 0,
      incomeRecords: 0,
      expenseRecords: 0,
      totalRecords: 0
    };

    summary.forEach(item => {
      if (item._id === 'income') {
        result.totalIncome = item.total;
        result.incomeRecords = item.count;
      } else if (item._id === 'expense') {
        result.totalExpense = item.total;
        result.expenseRecords = item.count;
      }
    });

    result.netBalance = result.totalIncome - result.totalExpense;
    result.totalRecords = result.incomeRecords + result.expenseRecords;

    res.json({
      success: true,
      summary: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get category-wise breakdown
// @route   GET /api/summary/category
// @access  Private (all authenticated users)
exports.getCategoryBreakdown = async (req, res) => {
  try {
    const breakdown = await Record.aggregate([
      {
        $match: { isDeleted: false }
      },
      {
        $group: {
          _id: {
            category: '$category',
            type: '$type'
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    // Organize by category
    const categoryData = {};
    
    breakdown.forEach(item => {
      const category = item._id.category;
      const type = item._id.type;
      
      if (!categoryData[category]) {
        categoryData[category] = {
          category,
          income: 0,
          expense: 0,
          total: 0,
          recordCount: 0
        };
      }
      
      if (type === 'income') {
        categoryData[category].income = item.total;
      } else {
        categoryData[category].expense = item.total;
      }
      
      categoryData[category].total += item.total;
      categoryData[category].recordCount += item.count;
    });

    const categories = Object.values(categoryData)
      .sort((a, b) => b.total - a.total);

    res.json({
      success: true,
      count: categories.length,
      categories
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get monthly trends (last 12 months)
// @route   GET /api/summary/monthly
// @access  Private (all authenticated users)
exports.getMonthlyTrends = async (req, res) => {
  try {
    const { months = 12 } = req.query;
    
    // Calculate date from X months ago
    const monthsAgo = new Date();
    monthsAgo.setMonth(monthsAgo.getMonth() - parseInt(months));

    const trends = await Record.aggregate([
      {
        $match: {
          isDeleted: false,
          date: { $gte: monthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Organize by month
    const monthlyData = {};
    
    trends.forEach(item => {
      const monthKey = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          period: monthKey,
          year: item._id.year,
          month: item._id.month,
          income: 0,
          expense: 0,
          net: 0,
          recordCount: 0
        };
      }
      
      if (item._id.type === 'income') {
        monthlyData[monthKey].income = item.total;
      } else {
        monthlyData[monthKey].expense = item.total;
      }
      
      monthlyData[monthKey].recordCount += item.count;
    });

    // Calculate net balance for each month
    const monthlyTrends = Object.values(monthlyData).map(month => ({
      ...month,
      net: month.income - month.expense
    }));

    res.json({
      success: true,
      count: monthlyTrends.length,
      trends: monthlyTrends
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get recent activity
// @route   GET /api/summary/recent
// @access  Private (all authenticated users)
exports.getRecentActivity = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const recentRecords = await Record.find({ isDeleted: false })
      .populate('user', 'username email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: recentRecords.length,
      records: recentRecords
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get statistics for custom date range
// @route   GET /api/summary/date-range
// @access  Private (all authenticated users)
exports.getDateRangeStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        error: 'Please provide both startDate and endDate (format: YYYY-MM-DD)'
      });
    }

    const stats = await Record.aggregate([
      {
        $match: {
          isDeleted: false,
          date: {
            $gte: new Date(startDate),
            $lte: new Date(endDate)
          }
        }
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' },
          maxAmount: { $max: '$amount' },
          minAmount: { $min: '$amount' }
        }
      }
    ]);

    const result = {
      period: { startDate, endDate },
      income: {
        total: 0,
        count: 0,
        average: 0,
        highest: 0,
        lowest: 0
      },
      expense: {
        total: 0,
        count: 0,
        average: 0,
        highest: 0,
        lowest: 0
      },
      netBalance: 0
    };

    stats.forEach(stat => {
      if (stat._id === 'income') {
        result.income = {
          total: stat.total,
          count: stat.count,
          average: stat.avgAmount,
          highest: stat.maxAmount,
          lowest: stat.minAmount
        };
      } else {
        result.expense = {
          total: stat.total,
          count: stat.count,
          average: stat.avgAmount,
          highest: stat.maxAmount,
          lowest: stat.minAmount
        };
      }
    });

    result.netBalance = result.income.total - result.expense.total;

    res.json({
      success: true,
      statistics: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};