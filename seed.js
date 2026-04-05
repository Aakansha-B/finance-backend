// require('dotenv').config();
// const mongoose = require('mongoose');
// const User = require('./src/models/user.model');
// const Record = require('./src/models/record.model');

// const connectDB = async () => {
//   await mongoose.connect(process.env.MONGO_URI);
//   console.log('✅ MongoDB Connected');
// };

// const seedRecords = async () => {
//   try {
//     await connectDB();

//     // Get admin and analyst users
//     const admin = await User.findOne({ role: 'admin' });
//     const analyst = await User.findOne({ role: 'analyst' });

//     if (!admin || !analyst) {
//       console.log('❌ Error: Admin or Analyst user not found!');
//       console.log('Please create users first via registration.');
//       process.exit(1);
//     }

//     console.log(`👤 Admin: ${admin.username}`);
//     console.log(`👤 Analyst: ${analyst.username}`);

//     // Step 1: Update all existing records to 2026 dates (Jan 1 → Apr 4)
//     console.log('\n📝 Updating existing records to 2026 dates...');
//     const existingRecords = await Record.find({ isDeleted: false });
    
//     const baseDate = new Date('2026-01-01');
//     const maxDays = 93; // Jan 1 → Apr 4

//     for (let i = 0; i < existingRecords.length; i++) {
//       const record = existingRecords[i];
      
//       const newDate = new Date(baseDate);
//       newDate.setDate(baseDate.getDate() + (i % maxDays));
      
//       record.date = newDate;
//       await record.save();
//     }
//     console.log(`✅ Updated ${existingRecords.length} existing records`);

//     // Step 2: Create new records
//     console.log('\n📝 Creating new records...');

//     const newRecords = [
//       // ADMIN RECORDS
//       {
//         amount: 7000,
//         type: 'income',
//         category: 'salary',
//         date: new Date('2026-04-02'),
//         description: 'April salary',
//         user: admin._id
//       },
//       {
//         amount: 2500,
//         type: 'income',
//         category: 'investment',
//         date: new Date('2026-04-03'),
//         description: 'Mutual fund returns',
//         user: admin._id
//       },
//       {
//         amount: 1800,
//         type: 'expense',
//         category: 'utilities',
//         date: new Date('2026-03-28'),
//         description: 'Rent and electricity',
//         user: admin._id
//       },
//       {
//         amount: 450,
//         type: 'expense',
//         category: 'food',
//         date: new Date('2026-03-30'),
//         description: 'Groceries',
//         user: admin._id
//       },
//       {
//         amount: 900,
//         type: 'expense',
//         category: 'healthcare',
//         date: new Date('2026-03-25'),
//         description: 'Medical checkup',
//         user: admin._id
//       },
//       {
//         amount: 300,
//         type: 'expense',
//         category: 'entertainment',
//         date: new Date('2026-03-20'),
//         description: 'Concert tickets',
//         user: admin._id
//       },
//       {
//         amount: 1500,
//         type: 'income',
//         category: 'salary',
//         date: new Date('2026-03-15'),
//         description: 'Bonus payment',
//         user: admin._id
//       },
//       {
//         amount: 600,
//         type: 'expense',
//         category: 'education',
//         date: new Date('2026-03-10'),
//         description: 'Book purchases',
//         user: admin._id
//       },

//       // ANALYST RECORDS
//       {
//         amount: 5500,
//         type: 'income',
//         category: 'freelance',
//         date: new Date('2026-04-01'),
//         description: 'Website development project',
//         user: analyst._id
//       },
//       {
//         amount: 3200,
//         type: 'income',
//         category: 'freelance',
//         date: new Date('2026-03-29'),
//         description: 'Mobile app consultation',
//         user: analyst._id
//       },
//       {
//         amount: 800,
//         type: 'expense',
//         category: 'food',
//         date: new Date('2026-03-27'),
//         description: 'Weekly groceries',
//         user: analyst._id
//       },
//       {
//         amount: 350,
//         type: 'expense',
//         category: 'transport',
//         date: new Date('2026-03-26'),
//         description: 'Fuel and parking',
//         user: analyst._id
//       },
//       {
//         amount: 4000,
//         type: 'income',
//         category: 'freelance',
//         date: new Date('2026-03-22'),
//         description: 'UI/UX design work',
//         user: analyst._id
//       },
//       {
//         amount: 250,
//         type: 'expense',
//         category: 'utilities',
//         date: new Date('2026-03-21'),
//         description: 'Internet bill',
//         user: analyst._id
//       },
//       {
//         amount: 500,
//         type: 'expense',
//         category: 'food',
//         date: new Date('2026-03-19'),
//         description: 'Restaurant meals',
//         user: analyst._id
//       },
//       {
//         amount: 200,
//         type: 'expense',
//         category: 'transport',
//         date: new Date('2026-03-18'),
//         description: 'Uber rides',
//         user: analyst._id
//       },
//       {
//         amount: 2800,
//         type: 'income',
//         category: 'freelance',
//         date: new Date('2026-03-17'),
//         description: 'API development',
//         user: analyst._id
//       },
//       {
//         amount: 400,
//         type: 'expense',
//         category: 'entertainment',
//         date: new Date('2026-03-16'),
//         description: 'Gaming subscription',
//         user: analyst._id
//       },
//       {
//         amount: 700,
//         type: 'expense',
//         category: 'healthcare',
//         date: new Date('2026-03-15'),
//         description: 'Dental treatment',
//         user: analyst._id
//       },
//       {
//         amount: 150,
//         type: 'expense',
//         category: 'other',
//         date: new Date('2026-03-14'),
//         description: 'Miscellaneous expenses',
//         user: analyst._id
//       }
//     ];

//     // Insert all new records at once
//     const created = await Record.insertMany(newRecords);
//     console.log(`✅ Created ${created.length} new records`);

//     // Show summary
//     console.log('\n📊 Final Summary:');
//     const allRecords = await Record.find({ isDeleted: false });
    
//     const adminRecords = allRecords.filter(r => r.user.toString() === admin._id.toString());
//     const analystRecords = allRecords.filter(r => r.user.toString() === analyst._id.toString());
    
//     const totalIncome = allRecords
//       .filter(r => r.type === 'income')
//       .reduce((sum, r) => sum + r.amount, 0);
    
//     const totalExpense = allRecords
//       .filter(r => r.type === 'expense')
//       .reduce((sum, r) => sum + r.amount, 0);

//     console.log(`📝 Total Records: ${allRecords.length}`);
//     console.log(`👤 Admin Records: ${adminRecords.length}`);
//     console.log(`👤 Analyst Records: ${analystRecords.length}`);
//     console.log(`💰 Total Income: ₹${totalIncome.toFixed(2)}`);
//     console.log(`💸 Total Expense: ₹${totalExpense.toFixed(2)}`);
//     console.log(`💵 Net Balance: ₹${(totalIncome - totalExpense).toFixed(2)}`);
    
//     console.log('\n✅ Seeding complete!');
//     process.exit(0);

//   } catch (error) {
//     console.error('❌ Error:', error.message);
//     process.exit(1);
//   }
// };

// seedRecords();


require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/user.model');
const Record = require('./src/models/record.model');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ MongoDB Connected');
};

const seedRecords = async () => {
  try {
    await connectDB();

    // Get admin and analyst users
    const admin = await User.findOne({ role: 'admin' });
    const analyst = await User.findOne({ role: 'analyst' });

    if (!admin || !analyst) {
      console.log('❌ Error: Admin or Analyst user not found!');
      console.log('Please create users first via registration.');
      process.exit(1);
    }

    console.log(`👤 Admin: ${admin.username}`);
    console.log(`👤 Analyst: ${analyst.username}`);

    // Step 2: Create new records (do NOT touch existing ones)
    console.log('\n📝 Creating new records...');

    const newRecords = [
      // ADMIN RECORDS (early April 2026, ≤ 2026-04-04)
      {
        amount: 7000,
        type: 'income',
        category: 'salary',
        date: new Date('2026-04-01'),
        description: 'April salary',
        user: admin._id
      },
      {
        amount: 2500,
        type: 'income',
        category: 'investment',
        date: new Date('2026-04-02'),
        description: 'Mutual fund returns',
        user: admin._id
      },
      {
        amount: 1800,
        type: 'expense',
        category: 'utilities',
        date: new Date('2026-04-01'),
        description: 'Rent and electricity',
        user: admin._id
      },
      {
        amount: 450,
        type: 'expense',
        category: 'food',
        date: new Date('2026-04-02'),
        description: 'Groceries',
        user: admin._id
      },
      {
        amount: 900,
        type: 'expense',
        category: 'healthcare',
        date: new Date('2026-04-03'),
        description: 'Medical checkup',
        user: admin._id
      },
      {
        amount: 300,
        type: 'expense',
        category: 'entertainment',
        date: new Date('2026-04-03'),
        description: 'Concert tickets',
        user: admin._id
      },
      {
        amount: 1500,
        type: 'income',
        category: 'salary',
        date: new Date('2026-04-04'),
        description: 'Bonus payment',
        user: admin._id
      },
      {
        amount: 600,
        type: 'expense',
        category: 'education',
        date: new Date('2026-04-04'),
        description: 'Book purchases',
        user: admin._id
      },

      // ANALYST RECORDS (early April 2026, ≤ 2026-04-04)
      {
        amount: 5500,
        type: 'income',
        category: 'freelance',
        date: new Date('2026-04-01'),
        description: 'Website development project',
        user: analyst._id
      },
      {
        amount: 3200,
        type: 'income',
        category: 'freelance',
        date: new Date('2026-04-02'),
        description: 'Mobile app consultation',
        user: analyst._id
      },
      {
        amount: 800,
        type: 'expense',
        category: 'food',
        date: new Date('2026-04-01'),
        description: 'Weekly groceries',
        user: analyst._id
      },
      {
        amount: 350,
        type: 'expense',
        category: 'transport',
        date: new Date('2026-04-02'),
        description: 'Fuel and parking',
        user: analyst._id
      },
      {
        amount: 4000,
        type: 'income',
        category: 'freelance',
        date: new Date('2026-04-03'),
        description: 'UI/UX design work',
        user: analyst._id
      },
      {
        amount: 250,
        type: 'expense',
        category: 'utilities',
        date: new Date('2026-04-03'),
        description: 'Internet bill',
        user: analyst._id
      },
      {
        amount: 500,
        type: 'expense',
        category: 'food',
        date: new Date('2026-04-04'),
        description: 'Restaurant meals',
        user: analyst._id
      },
      {
        amount: 200,
        type: 'expense',
        category: 'transport',
        date: new Date('2026-04-04'),
        description: 'Uber rides',
        user: analyst._id
      }
    ];

    const created = await Record.insertMany(newRecords);
    console.log(`✅ Created ${created.length} new records`);

    // Step 3: Show summary
    console.log('\n📊 Final Summary:');
    const allRecords = await Record.find({ isDeleted: false });

    const adminRecords = allRecords.filter(r => r.user.toString() === admin._id.toString());
    const analystRecords = allRecords.filter(r => r.user.toString() === analyst._id.toString());

    const totalIncome = allRecords
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0);

    const totalExpense = allRecords
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0);

    console.log(`📝 Total Records: ${allRecords.length}`);
    console.log(`👤 Admin Records: ${adminRecords.length}`);
    console.log(`👤 Analyst Records: ${analystRecords.length}`);
    console.log(`💰 Total Income: ₹${totalIncome.toFixed(2)}`);
    console.log(`💸 Total Expense: ₹${totalExpense.toFixed(2)}`);
    console.log(`💵 Net Balance: ₹${(totalIncome - totalExpense).toFixed(2)}`);

    console.log('\n✅ Seeding complete!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

seedRecords();