const Record = require('../models/record.model');

// @desc    Get all records with filtering
// @route   GET /api/records
// @access  Private (all authenticated users)

exports.getAllRecords = async (req, res) => {
  try {
    const { type, category, startDate, endDate, search, page = 1, limit = 20 } = req.query;
    
    // Build query
    let query = { isDeleted: false };
    
    if (type) query.type = type;
    if (category) query.category = category;
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    
    if (search) {
      query.description = { $regex: search, $options: 'i' };
    }
    
    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    
    // Get total count for pagination info
    const total = await Record.countDocuments(query);
    
    const records = await Record.find(query)
      .populate('user', 'username email')
      .sort({ date: -1 })
      .skip(skip)
      .limit(limitNum);
    
    res.json({
      success: true,
      count: records.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      records
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get single record
// @route   GET /api/records/:id
// @access  Private
exports.getRecord = async (req, res) => {
  try {
    const record = await Record.findById(req.params.id)
      .populate('user', 'username email');

    if (!record || record.isDeleted) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json({
      success: true,
      record
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Create new record
// @route   POST /api/records
// @access  Private (Analyst and Admin only)
exports.createRecord = async (req, res) => {
  try {
    const { amount, type, category, date, description } = req.body;

    // Validate required fields
    if (!amount || !type || !category) {
      return res.status(400).json({
        error: 'Please provide amount, type, and category'
      });
    }

    const record = await Record.create({
      amount,
      type,
      category,
      date: date || Date.now(),
      description,
      user: req.user._id  // Automatically assign to logged-in user
    });

    // Populate user info before sending response
    await record.populate('user', 'username email');

    res.status(201).json({
      success: true,
      record
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// @desc    Update record
// @route   PATCH /api/records/:id
// @access  Private (Owner or Admin only)
exports.updateRecord = async (req, res) => {
  try {
    const record = await Record.findById(req.params.id);

    if (!record || record.isDeleted) {
      return res.status(404).json({ error: 'Record not found' });
    }

    // Check ownership: only owner or admin can update
    if (record.user.toString() !== req.user._id.toString() && 
        req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'You can only update your own records'
      });
    }

    const { amount, type, category, date, description } = req.body;

    // Update fields if provided
    if (amount !== undefined) record.amount = amount;
    if (type) record.type = type;
    if (category) record.category = category;
    if (date) record.date = date;
    if (description !== undefined) record.description = description;

    await record.save();
    await record.populate('user', 'username email');

    res.json({
      success: true,
      record
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// @desc    Delete record (soft delete)
// @route   DELETE /api/records/:id
// @access  Private (Admin only)
exports.deleteRecord = async (req, res) => {
  try {
    const record = await Record.findById(req.params.id);

    if (!record || record.isDeleted) {
      return res.status(404).json({ error: 'Record not found' });
    }

    // Soft delete
    record.isDeleted = true;
    await record.save();

    res.json({
      success: true,
      message: 'Record deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get records statistics
// @route   GET /api/records/stats
// @access  Private
exports.getStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        error: 'Please provide startDate and endDate'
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
          avgAmount: { $avg: '$amount' }
        }
      }
    ]);

    const result = {
      totalIncome: 0,
      totalExpense: 0,
      incomeCount: 0,
      expenseCount: 0,
      avgIncome: 0,
      avgExpense: 0
    };

    stats.forEach(stat => {
      if (stat._id === 'income') {
        result.totalIncome = stat.total;
        result.incomeCount = stat.count;
        result.avgIncome = stat.avgAmount;
      } else {
        result.totalExpense = stat.total;
        result.expenseCount = stat.count;
        result.avgExpense = stat.avgAmount;
      }
    });

    result.netBalance = result.totalIncome - result.totalExpense;

    res.json({
      success: true,
      period: { startDate, endDate },
      stats: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};