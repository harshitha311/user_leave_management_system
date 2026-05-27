require('dotenv').config();

console.log('Current working directory:', process.cwd());
console.log('MONGODB_URI loaded:', !!process.env.MONGODB_URI);
console.log('MONGODB_URI value:', process.env.MONGODB_URI);
console.log('JWT_SECRET loaded:', !!process.env.JWT_SECRET);

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is not defined in environment variables');
  console.log('Please check your .env file exists and is properly formatted');
  process.exit(1);
}

const mongoose = require('mongoose');
const fs = require('fs');
const csv = require('csv-parser');
const Employee = require('./models/Employee');
const LeaveRequest = require('./models/LeaveRequest');
const UserProfile = require('./models/userprofile');

async function importEmployees(csvFilePath) {
  const employees = [];
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvFilePath)
      .pipe(csv({ trim: true }))
      .on('data', (row) => {
        if (row.SAPID && /^\d{8}$/.test(row.SAPID)) {
          employees.push({
            SAPID: row.SAPID,
            name: row.name,
            password: row.password,
            role: row.role,
          });
        } else {
          console.warn(`Invalid or missing SAPID: ${JSON.stringify(row)}`);
        }
      })
      .on('end', async () => {
        try {
          await Employee.insertMany(employees, { ordered: false });
          console.log('Employees imported successfully!');
          resolve();
        } catch (err) {
          if (err.code === 11000) {
            console.warn('Duplicate SAPIDs found in employees. Skipping duplicates.');
            resolve();
          } else {
            console.error('Error importing employees:', err);
            reject(err);
          }
        }
      })
      .on('error', reject);
  });
}

async function importLeaveRequests(csvFilePath) {
  const leaveRequests = [];
  const rows = [];
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvFilePath)
      .pipe(csv({ trim: true }))
      .on('data', (row) => rows.push(row))
      .on('end', async () => {
        try {
          for (const row of rows) {
            const employeeExists = await Employee.exists({ SAPID: row.SAPID });
            if (employeeExists) {
              leaveRequests.push({
                ID: parseInt(row.ID, 10),
                type: row.type,
                from: new Date(row.from),
                to: new Date(row.to),
                takenOn: new Date(row.takenOn),
                SAPID: row.SAPID,
                reason: row.reason,
                cancel: row.cancel,
              });
            } else {
              console.warn(`SAPID ${row.SAPID} not found. Skipping LeaveRequest.`);
            }
          }
          if (leaveRequests.length > 0) {
            await LeaveRequest.insertMany(leaveRequests, { ordered: false });
            console.log('LeaveRequests imported successfully!');
          } else {
            console.log('No valid leave requests to import.');
          }
          resolve();
        } catch (err) {
          if (err.code === 11000) {
            console.warn('Duplicate leave requests found. Skipping duplicates.');
            resolve();
          } else {
            console.error('Error importing leave requests:', err);
            reject(err);
          }
        }
      })
      .on('error', (err) => reject(err));
  });
}

async function importTelstraProfiles(csvFilePath) {
  const profiles = [];
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvFilePath)
      .pipe(csv({ trim: true }))
      .on('data', (row) => {
        if (!row.sapId || row.sapId === '') {
          console.error('Row skipped due to missing or empty sapId:', row);
          return;
        }
        profiles.push({
          project: 'Telstra',
          sapId: row.sapId,
          did: row.did,
          name: row.name,
          password: row.password,
          telstraContingentNumber: row.telstraContingentNumber,
          hclMailId: row.hclMailId,
          telstraEmailId: row.telstraEmailId,
          phoneNumber: row.phoneNumber,
          chapterLead: row.chapterLead,
          personalEmailId: row.personalEmailId,
          teamName: row.teamName,
          skill: row.skill,
          businessArea: row.businessArea,
          dateOfBirth: row.dateOfBirth ? new Date(row.dateOfBirth) : null,
          roleInTelstra: row.roleInTelstra,
          currentAddress: row.currentAddress,
          city: row.city,
          pincode: row.pincode,
          emergencyContactNumber: row.emergencyContactNumber,
        });
      })
      .on('end', async () => {
        try {
          if (profiles.length > 0) {
            await UserProfile.insertMany(profiles, { ordered: false });
            console.log('Telstra user profiles imported successfully!');
          } else {
            console.log('No valid Telstra user profiles to insert.');
          }
          resolve();
        } catch (err) {
          if (err.code === 11000) {
            console.warn('Duplicate sapId found. Skipping duplicates during Telstra user profile import.');
            resolve();
          } else {
            console.error('Error importing Telstra user profiles:', err);
            reject(err);
          }
        }
      })
      .on('error', reject);
  });
}

async function importStarhubProfiles(csvFilePath) {
  const profiles = [];
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvFilePath)
      .pipe(csv({ trim: true }))
      .on('data', (row) => {
        if (!row.sapId || row.sapId === '') {
          console.error('Starhub row skipped due to missing or empty sapId:', row);
          return;
        }
        const profile = {
          project: 'Starhub',
          sapId: row.sapId,
          name: row.name,
          password: row.password,
          hclMailId: row.hclMailId,
          phoneNumber: row.phoneNumber,
          personalEmailId: row.personalEmailId,
          teamName: row.teamName,
          skill: row.skill,
          businessArea: row.businessArea,
          dateOfBirth: row.dateOfBirth ? new Date(row.dateOfBirth) : null,
          currentAddress: row.currentAddress,
          city: row.city,
          pincode: row.pincode,
          state: row.state,
          ntId: row.ntId,
          roleInStarhub: row.roleInStarhub,
          starhubEmailId: row.starhubEmailId,
          starhubEmployeeId: row.starhubEmployeeId,
          starhubLead: row.starhubLead,
        };
        console.log('Starhub profile parsed:', profile.sapId);
        profiles.push(profile);
      })
      .on('end', async () => {
        try {
          if (profiles.length > 0) {
            for (const profile of profiles) {
              await UserProfile.updateOne(
                { sapId: profile.sapId },
                { $set: profile },
                { upsert: true }
              );
              console.log('Starhub profile upserted:', profile.sapId);
            }
            const count = await UserProfile.countDocuments({ project: 'Starhub' });
            console.log(`Starhub user profiles in DB: ${count}`);
          } else {
            console.log('No valid Starhub user profiles to insert.');
          }
          resolve();
        } catch (err) {
          console.error('Error importing Starhub user profiles:', err);
          reject(err);
        }
      })
      .on('error', (err) => {
        console.error('Stream error in Starhub import:', err);
        reject(err);
      });
  });
}

async function importMeasatProfiles(csvFilePath) {
  const profiles = [];
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvFilePath)
      .pipe(csv({ trim: true }))
      .on('data', (row) => {
        if (!row.sapId || row.sapId === '') {
          console.error('Measat row skipped due to missing or empty sapId:', row);
          return;
        }
        const profile = {
          project: 'Measat',
          sapId: row.sapId,
          name: row.name,
          password: row.password,
          hclMailId: row.hclMailId,
          phoneNumber: row.phoneNumber,
          personalEmailId: row.personalEmailId,
          dateOfBirth: row.dateOfBirth ? new Date(row.dateOfBirth) : null,
          currentAddress: row.currentAddress,
          city: row.city,
          pincode: row.pincode,
          state: row.state,
          measatLead: row.measatLead,
          teamName: row.teamName,
          skill: row.skill,
          businessArea: row.businessArea,
          roleInMeasat: row.roleInMeasat,
        };
        console.log('Measat profile parsed:', profile.sapId);
        profiles.push(profile);
      })
      .on('end', async () => {
        try {
          if (profiles.length > 0) {
            for (const profile of profiles) {
              await UserProfile.updateOne(
                { sapId: profile.sapId },
                { $set: profile },
                { upsert: true }
              );
              console.log('Measat profile upserted:', profile.sapId);
            }
            const count = await UserProfile.countDocuments({ project: 'Measat' });
            console.log(`Measat user profiles in DB: ${count}`);
          } else {
            console.log('No valid Measat user profiles to insert.');
          }
          resolve();
        } catch (err) {
          console.error('Error importing Measat user profiles:', err);
          reject(err);
        }
      })
      .on('error', (err) => {
        console.error('Stream error in Measat import:', err);
        reject(err);
      });
  });
}


async function main() {
  try {
    console.log('Attempting to connect to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    await importEmployees('./src/server/database/employee.csv');
    await importLeaveRequests('./src/server/database/request.csv');
    await importTelstraProfiles('./src/server/database/telstrauserprofiles.csv');
    await importStarhubProfiles('./src/server/database/starhubuserprofiles.csv');
    await importMeasatProfiles('./src/server/database/measatuserprofiles.csv');

  } catch (error) {
    console.error('Error during import process:', error);
  } finally {
    try {
      await mongoose.connection.close();
      console.log('Connection to MongoDB Atlas closed');
    } catch (err) {
      console.error('Error closing the MongoDB connection:', err);
    }
    process.exit(0);
  }
}

main();
