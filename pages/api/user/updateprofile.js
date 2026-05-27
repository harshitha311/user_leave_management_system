import { connectDB } from '@/server/config/db';
import UserProfile from '@/server/models/userprofile';

// Map frontend field names to DB keys
const fieldMap = {
  "HCL SAP ID": "sapId",
  "DID": "did",
  "Name": "name",
  "Telstra Contingent Number": "telstraContingentNumber",
  "HCL Mail ID": "hclMailId",
  "Telstra Email ID": "telstraEmailId",
  "Phone Number": "phoneNumber",
  "Chapter Lead": "chapterLead",
  "Personal Email ID": "personalEmailId",
  "Team Name": "teamName",
  "Skill": "skill",
  "Business Area": "businessArea",
  "Date of Birth": "dateOfBirth",
  "Role in Telstra": "roleInTelstra",
  "Current Address": "currentAddress",
  "City": "city",
  "Pincode": "pincode",
  "Emergency Contact Number": "emergencyContactNumber",
  "Profile Picture": "profilePicture",
  "NT ID": "ntId",
  "Role in Starhub": "roleInStarhub",
  "Starhub Email ID": "starhubEmailId",
  "Starhub Employee ID": "starhubEmployeeId",
  "Starhub Lead": "starhubLead",
  "Role in Measat": "roleInMeasat",
  "Measat Lead": "measatLead"
  // Removed duplicate "Role in Telstra" entry
};

// Helper function to merge existing user with update, enforcing required fields per project
function mergeProfileUpdates(existingUser, updateFields) {
  const merged = { ...existingUser.toObject(), ...updateFields };

  // Ensure the project field stays unchanged or present
  if (!merged.project && existingUser.project) {
    merged.project = existingUser.project;
  }

  // Conditional required fields based on project
  switch (merged.project) {
    case 'Telstra':
      if (!merged.sapId || !merged.did || !merged.name || !merged.password) {
        throw new Error('Missing required Telstra fields: sapId, did, name, password');
      }
      break;
    case 'Starhub':
      if (!merged.sapId || !merged.name || !merged.password) {
        throw new Error('Missing required Starhub fields: sapId, name, password');
      }
      break;
    case 'Measat':
      if (!merged.sapId || !merged.name || !merged.password) {
        throw new Error('Missing required Measat fields: sapId, name, password');
      }
      break;
    default:
      break;
  }

  return merged;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Only POST requests allowed' });
  }

  try {
    await connectDB();

    const data = req.body;
    console.log('Received request body:', JSON.stringify(data, null, 2));

    const sapIdFromFrontend = data['HCL SAP ID'];
    console.log('SAP ID from frontend:', sapIdFromFrontend);

    if (!sapIdFromFrontend) {
      return res.status(400).json({ message: 'HCL SAP ID is required' });
    }

    // Build update fields with improved validation
    const updateFields = {};
    for (const [key, value] of Object.entries(data)) {
      const dbKey = fieldMap[key];
      if (dbKey && value !== undefined && value !== null && value !== '') {
        if (dbKey === "dateOfBirth" && typeof value === 'string') {
          const dob = new Date(value);
          if (!isNaN(dob.getTime())) {
            updateFields[dbKey] = dob;
          } else {
            console.warn(`Invalid date format for dateOfBirth: ${value}`);
          }
        } else {
          updateFields[dbKey] = value;
        }
      }
    }

    console.log('Mapped update fields:', JSON.stringify(updateFields, null, 2));

    // Check if there are any fields to update
    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({ 
        message: 'No valid fields to update',
        receivedData: data,
        fieldMap: fieldMap
      });
    }

    // Try both field names since your login model uses SAPID (uppercase)
    const query = { 
      $or: [
        { sapId: String(sapIdFromFrontend) },
        { SAPID: String(sapIdFromFrontend) }
      ]
    };
    console.log('Query:', query);

    const existingUser = await UserProfile.findOne(query);
    console.log('Existing user found:', !!existingUser);

    if (!existingUser) {
      // Debug: Let's see what users exist and check field names
      const allUsers = await UserProfile.find({}).limit(5);
      console.log('Available users (first 5) with all fields:', JSON.stringify(allUsers, null, 2));
      
      // Also check if there's a user with SAPID field
      const userWithSAPID = await UserProfile.findOne({ SAPID: String(sapIdFromFrontend) });
      console.log('User found with SAPID field:', !!userWithSAPID);
      
      return res.status(404).json({
        message: 'User not found with the provided SAP ID',
        providedSapId: sapIdFromFrontend,
        checkedBothFields: true,
        sampleUser: allUsers[0] ? Object.keys(allUsers[0].toObject()) : 'No users found'
      });
    }

    try {
      console.log('Before merge - existing user project:', existingUser.project);
      const mergedProfile = mergeProfileUpdates(existingUser, updateFields);
      console.log('Merged profile fields:', Object.keys(mergedProfile));

      // Use findByIdAndUpdate instead of findOneAndUpdate for better reliability
      const updatedUser = await UserProfile.findByIdAndUpdate(
        existingUser._id,
        { $set: updateFields }, // Use updateFields directly instead of merged
        { new: true, runValidators: true, lean: true }
      );

      console.log('Update successful');

      return res.status(200).json({
        message: 'Profile updated successfully',
        user: updatedUser,
        updatedFields: Object.keys(updateFields)
      });
    } catch (validationError) {
      console.error('Validation Error:', validationError);
      return res.status(400).json({ 
        message: `Validation error: ${validationError.message}`,
        details: validationError.errors || {},
        stack: process.env.NODE_ENV === 'development' ? validationError.stack : undefined
      });
    }

  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      message: 'Internal Server Error',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}