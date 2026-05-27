const mongoose = require('mongoose');

const UserProfileSchema = new mongoose.Schema({
  project: {
    type: String,
    enum: ["Telstra", "Starhub", "Measat"],
    default: "Telstra",
    required: true
  },

  sapId: {
    type: String,
    required: true,
    match: [/^\d{8}$/, 'SAP ID must be exactly 8 digits'],
    unique: true
  },
  did: {
    type: String,
    required: function () {
      return this.project === "Telstra";   // ✅ only for Telstra
    },
    match: [
      /^[A-Za-z]\d{6}$/,
      'DID must start with a letter followed by 6 digits'
    ]
  },
  name: { type: String, required: true },

 
  password: {
    type: String,
    required: true,
    minlength: [6, 'Password must be at least 6 characters']
  },

 
  hclMailId: {
    type: String,
    match: [/@hcltech\.com$/, 'HCL Mail ID must end with @hcltech.com']
  },
  phoneNumber: {
    type: String,
    match: [/^\d{10}$/, 'Phone Number must be exactly 10 digits']
  },
  personalEmailId: { type: String },
  dateOfBirth: { type: Date },
  currentAddress: { type: String },
  city: { type: String },
  pincode: {
    type: String,
    match: [/^\d{6}$/, 'Pincode must be exactly 6 digits']
  },
  state: { type: String },
  chapterLead: { type: String },
  teamName: { type: String },
  skill: { type: String },
  businessArea: { type: String },
  emergencyContactNumber: {
    type: String,
    match: [/^\d{10}$/, 'Emergency Contact Number must be 10 digits']
  },

 
  telstraEmailId: {
    type: String,
    match: [/^[a-zA-Z0-9.\_%+-]+@team\.telstra\.com$/, 'Telstra Email must end with @team.telstra.com']
  },
  telstraContingentNumber: {
    type: String,
    match: [/^\d{6,10}$/, 'Telstra Contingent Number must be 6 to 10 digits']
  },
  roleInTelstra: { type: String },

 
  ntId: { type: String },
  roleInStarhub: { type: String },
  starhubEmailId: { type: String },
  starhubEmployeeId: { type: String },
  starhubLead: { type: String },

 
  roleInMeasat: { type: String },
  measatLead: { type: String },


  profilePicture: { type: String }
});

module.exports = mongoose.models.UserProfile || mongoose.model('UserProfile', UserProfileSchema);
