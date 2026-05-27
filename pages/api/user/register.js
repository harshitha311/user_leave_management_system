import mongoose from 'mongoose';
import { connectDB } from '@/server/config/db';
import UserProfile from '@/server/models/userprofile';
import Employee from '@/server/models/Employee';
import LeaveRequest from '@/server/models/LeaveRequest';
import bcrypt from 'bcryptjs';

// Map frontend field names to database field names
const fieldMap = {
  "HCL SAP ID": "sapId",
  "DID": "did", 
  "Name": "name",
  "Password": "password",
  "Telstra Contingent Number": "telstraContingentNumber",
  "HCL Mail ID": "hclMailId",
  "Telstra Email ID": "telstraEmailId",
  "Phone Number": "phoneNumber",
  "Phone": "phoneNumber", // For Starhub
  "Phone No": "phoneNumber", // For Measat
  "Chapter Lead": "chapterLead",
  "Personal Email ID": "personalEmailId",
  "Team Name": "teamName",
  "Skill": "skill",
  "Business Area": "businessArea",
  "Date of Birth": "dateOfBirth",
  "DOB": "dateOfBirth", // Alternative field name
  "Role in Telstra": "roleInTelstra",
  "Role in Starhub": "roleInStarhub",
  "Role in Measat": "roleInMeasat",
  "Current Address": "currentAddress",
  "City": "city",
  "Pincode": "pincode",
  "State": "state",
  "Emergency Contact Number": "emergencyContactNumber",
  "Profile Picture": "profilePicture",
  "NT ID": "ntId",
  "Starhub Email ID": "starhubEmailId",
  "Starhub Employee ID": "starhubEmployeeId",
  "Starhub Lead": "starhubLead",
  "Measat Lead": "measatLead"
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Only POST requests allowed' });
  }

  let session;
  try {
    await connectDB();

    const data = req.body;
    console.log('Registration request body:', data);

    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({ message: 'No data provided' });
    }

    const project = data.project || 'Telstra'; 
    console.log('Project type:', project);

    const newUserData = {};

    // ✅ Map fields
    for (const [key, value] of Object.entries(data)) {
      const dbKey = fieldMap[key] || key; 
      if (dbKey && value !== undefined && value !== null && value !== '') {
        if (dbKey === "dateOfBirth" && typeof value === 'string') {
          const dob = new Date(value);
          if (!isNaN(dob.getTime())) {
            newUserData[dbKey] = dob;
          }
        } else {
          newUserData[dbKey] = value;
        }
      }
    }

    console.log('Mapped user data:', newUserData);

    // ✅ Required fields logic
    let requiredFields = ['sapId', 'name', 'password'];
    if (project === 'Telstra') {
      requiredFields.push('did');
    }

    const missingFields = requiredFields.filter(field => !newUserData[field]);
    if (missingFields.length > 0) {
      return res.status(400).json({ 
        message: `Missing required fields for ${project}: ${missingFields.join(', ')}`,
        missingFields
      });
    }

    // ✅ For non-Telstra: completely remove did (do NOT generate a fake one)
    if (project !== 'Telstra' && newUserData.did) {
      delete newUserData.did;
    }

    // Start transaction
    session = await mongoose.startSession();
    session.startTransaction();

    // Hash password
    if (newUserData.password) {
      const salt = await bcrypt.genSalt(10);
      newUserData.password = await bcrypt.hash(newUserData.password, salt);
    }

    newUserData.project = project;

    // --- 1. Save into UserProfile ---
    console.log('Creating UserProfile with data:', newUserData);
    const newUserProfile = new UserProfile(newUserData);

    const validationError = newUserProfile.validateSync();
    if (validationError) throw validationError;

    const savedUser = await newUserProfile.save({ session });

    // --- 2. Save into Employee ---
    const empDoc = new Employee({
      SAPID: newUserData.sapId,
      name: newUserData.name,
      password: newUserData.password,
      role: 'user',
      project: project
    });
    await empDoc.save({ session });

    // --- 3. Initial LeaveRequest ---
    const leaveId = Date.now();
    await LeaveRequest.create([{
      ID: leaveId,
      type: 'Full Day',
      from: new Date(),
      to: new Date(),
      SAPID: newUserData.sapId,
      reason: 'Account initialised',
      cancel: '0'
    }], { session });

    // Commit
    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      message: `${project} user registered successfully & synced`,
      user: {
        ...savedUser.toObject(),
        password: undefined
      }
    });

  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    console.error('Registration API Error:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: `Validation failed: ${messages.join(', ')}` });
    }

    if (error.code === 11000) {
      return res.status(409).json({ message: 'SAP ID or Leave ID already exists.' });
    }

    return res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
}
