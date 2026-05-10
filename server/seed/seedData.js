require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Medicine = require('../models/Medicine');
const AdherenceLog = require('../models/AdherenceLog');
const RiskAnalysis = require('../models/RiskAnalysis');
const CaregiverLink = require('../models/CaregiverLink');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Medicine.deleteMany({});
    await AdherenceLog.deleteMany({});
    await RiskAnalysis.deleteMany({});
    await CaregiverLink.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const users = await User.create([
      { name: 'Rahul Mehta', email: 'patient@demo.com', password: 'password123', role: 'patient', phone: '+91-9876543210' },
      { name: 'Ananya Singh', email: 'patient2@demo.com', password: 'password123', role: 'patient', phone: '+91-9876543211' },
      { name: 'Vikram Patel', email: 'patient3@demo.com', password: 'password123', role: 'patient', phone: '+91-9876543212' },
      { name: 'Priya Mehta', email: 'caregiver@demo.com', password: 'password123', role: 'caregiver', phone: '+91-9876543220' },
      { name: 'Dr. Sharma', email: 'doctor@demo.com', password: 'password123', role: 'doctor', phone: '+91-9876543230' },
      { name: 'Admin User', email: 'admin@demo.com', password: 'password123', role: 'admin', phone: '+91-9876543240' }
    ]);
    console.log(`Created ${users.length} users`);

    const [rahul, ananya, vikram, priya, drSharma, admin] = users;

    // Create medicines
    const medicines = await Medicine.create([
      { userId: rahul._id, medicineName: 'Metformin', dosage: '500mg', frequency: 'twice', startDate: new Date('2026-04-01'), reminderTimes: ['08:00', '20:00'], isActive: true },
      { userId: rahul._id, medicineName: 'Amlodipine', dosage: '5mg', frequency: 'once', startDate: new Date('2026-04-15'), reminderTimes: ['09:00'], isActive: true },
      { userId: ananya._id, medicineName: 'Levothyroxine', dosage: '50mcg', frequency: 'once', startDate: new Date('2026-03-01'), reminderTimes: ['07:00'], isActive: true },
      { userId: vikram._id, medicineName: 'Atorvastatin', dosage: '20mg', frequency: 'once', startDate: new Date('2026-04-10'), reminderTimes: ['21:00'], isActive: true },
      { userId: vikram._id, medicineName: 'Aspirin', dosage: '75mg', frequency: 'once', startDate: new Date('2026-04-10'), reminderTimes: ['08:00'], isActive: true }
    ]);
    console.log(`Created ${medicines.length} medicines`);

    // Generate adherence logs for last 30 days
    const logs = [];
    const now = new Date();

    for (let dayOffset = 30; dayOffset >= 0; dayOffset--) {
      const day = new Date(now);
      day.setDate(day.getDate() - dayOffset);

      // Rahul - good adherence (~85%)
      for (const time of ['08:00', '20:00']) {
        const scheduled = new Date(day);
        const [h, m] = time.split(':');
        scheduled.setHours(parseInt(h), parseInt(m), 0, 0);
        const rand = Math.random();
        let status, takenTime = null, delayMinutes = 0;
        if (rand < 0.75) { status = 'taken'; takenTime = new Date(scheduled.getTime() + Math.random() * 15 * 60000); }
        else if (rand < 0.85) { status = 'delayed'; delayMinutes = 30 + Math.floor(Math.random() * 60); takenTime = new Date(scheduled.getTime() + delayMinutes * 60000); }
        else { status = 'missed'; }
        logs.push({ userId: rahul._id, medicineId: medicines[0]._id, scheduledTime: scheduled, takenTime, status, delayMinutes });
      }

      // Ananya - moderate adherence (~65%)
      const scheduled2 = new Date(day);
      scheduled2.setHours(7, 0, 0, 0);
      const rand2 = Math.random();
      let status2, takenTime2 = null, delay2 = 0;
      if (rand2 < 0.55) { status2 = 'taken'; takenTime2 = new Date(scheduled2.getTime() + Math.random() * 10 * 60000); }
      else if (rand2 < 0.65) { status2 = 'delayed'; delay2 = 45; takenTime2 = new Date(scheduled2.getTime() + delay2 * 60000); }
      else { status2 = 'missed'; }
      logs.push({ userId: ananya._id, medicineId: medicines[2]._id, scheduledTime: scheduled2, takenTime: takenTime2, status: status2, delayMinutes: delay2 });

      // Vikram - poor adherence (~40%)
      for (const med of [medicines[3], medicines[4]]) {
        const time3 = med.reminderTimes[0];
        const scheduled3 = new Date(day);
        const [h3, m3] = time3.split(':');
        scheduled3.setHours(parseInt(h3), parseInt(m3), 0, 0);
        const rand3 = Math.random();
        let status3, takenTime3 = null, delay3 = 0;
        if (rand3 < 0.30) { status3 = 'taken'; takenTime3 = new Date(scheduled3.getTime() + Math.random() * 10 * 60000); }
        else if (rand3 < 0.40) { status3 = 'delayed'; delay3 = 60; takenTime3 = new Date(scheduled3.getTime() + delay3 * 60000); }
        else { status3 = 'missed'; }
        logs.push({ userId: vikram._id, medicineId: med._id, scheduledTime: scheduled3, takenTime: takenTime3, status: status3, delayMinutes: delay3 });
      }
    }

    await AdherenceLog.insertMany(logs);
    console.log(`Created ${logs.length} adherence logs`);

    // Create caregiver link
    await CaregiverLink.create({ caregiverId: priya._id, patientId: rahul._id, status: 'active' });
    console.log('Created caregiver link');

    console.log('\n✅ Seed data complete!');
    console.log('\n📋 Demo Accounts:');
    console.log('  Patient:   patient@demo.com / password123');
    console.log('  Patient2:  patient2@demo.com / password123');
    console.log('  Patient3:  patient3@demo.com / password123');
    console.log('  Caregiver: caregiver@demo.com / password123');
    console.log('  Doctor:    doctor@demo.com / password123');
    console.log('  Admin:     admin@demo.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
