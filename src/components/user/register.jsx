import { useState } from 'react';
import styles from './UserInfoForm.module.css';

// Field definitions for each project
const telstraFields = {
  sapId: "HCL SAP ID",
  did: "DID",
  name: "Name",
  password: "Password",  
  telstraContingentNumber: "Telstra Contingent Number",
  hclMailId: "HCL Mail ID",
  telstraEmailId: "Telstra Email ID",
  phoneNumber: "Phone Number",
  chapterLead: "Chapter Lead",
  personalEmailId: "Personal Email ID",
  teamName: "Team Name",
  skill: "Skill",
  businessArea: "Business Area",
  dateOfBirth: "Date of Birth",
  roleInTelstra: "Role in Telstra",
  currentAddress: "Current Address",
  city: "City",
  pincode: "Pincode",
  emergencyContactNumber: "Emergency Contact Number"
};

const starhubFields = {
  sapId: "HCL SAP ID",
  name: "Name",
  password: "Password",
  hclMailId: "HCL Mail ID",
  phoneNumber: "Phone",
  personalEmailId: "Personal Email ID",
  teamName: "Team Name",
  skill: "Skill",
  businessArea: "Business Area",
  dateOfBirth: "DOB",
  currentAddress: "Current Address",
  city: "City",
  pincode: "Pincode",
  state: "State",
  ntId: "NT ID",
  roleInStarhub: "Role in Starhub",
  starhubEmailId: "Starhub Email ID",
  starhubEmployeeId: "Starhub Employee ID",
  starhubLead: "Starhub Lead",
};

const measatFields = {
  sapId: "HCL SAP ID",
  name: "Name",
  password: "Password",
  hclMailId: "HCL Mail ID",
  phoneNumber: "Phone No",
  personalEmailId: "Personal Email ID",
  dateOfBirth: "DOB",
  currentAddress: "Current Address",
  city: "City",
  pincode: "Pincode",
  state: "State",
  measatLead: "Measat Lead",
  teamName: "Team Name",
  skill: "Skill",
  businessArea: "Business Area",
  roleInMeasat: "Role in Measat"
};

const Register = () => {
  const [selectedProject, setSelectedProject] = useState("Telstra");
  const [formData, setFormData] = useState({});
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Choose fields based on project
  const getActiveFields = () => {
    if (selectedProject === "Starhub") return starhubFields;
    if (selectedProject === "Measat") return measatFields;
    return telstraFields;
  };

  // Handle input change - now stores values by **key** not label
  const handleChange = (e, key) => {
    setFormData(prev => ({ ...prev, [key]: e.target.value }));
  };

  // Handle profile image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setMessage('❌ Image size should be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setProfileImage(event.target.result);
      setFormData(prev => ({ ...prev, profileImage: event.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = () => {
    document.getElementById('profileImageInput').click();
  };

  // Submit register form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      // Validate required fields before sending
      const requiredFields = ['sapId', 'name', 'password'];
      if (selectedProject === "Telstra") {
        requiredFields.push('did');
      }

      const missingFields = [];
      requiredFields.forEach(key => {
        if (!formData[key] || formData[key].trim() === '') {
          missingFields.push(getActiveFields()[key]);
        }
      });

      if (missingFields.length > 0) {
        setMessage(`❌ Please fill in required fields: ${missingFields.join(', ')}`);
        setLoading(false);
        return;
      }

      // Add project info to form data
      const dataToSend = { ...formData, project: selectedProject };
      
      console.log('Submitting registration data:', dataToSend);

      const res = await fetch('/api/user/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend),
      });

      const response = await res.json();
      console.log('Registration response:', response);

      if (res.ok) {
        setMessage('✅ Registration successful');
        setFormData({});
        setProfileImage(null);
        setTimeout(() => setMessage(''), 3000);
      } else {
        console.error('Registration failed:', response);
        setMessage(`❌ ${response.message || 'Registration failed'}`);
      }
    } catch (error) {
      console.error('Registration error:', error);
      setMessage('❌ Network error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.pageContainer}>
      {/* Profile Image Section */}
      <div className={styles.profileSection}>
        <div className={styles.profileImageContainer}>
          <div className={styles.profileImage} onClick={triggerFileInput} style={{cursor: 'pointer'}}>
            {profileImage ? (
              <img src={profileImage} alt="Profile" className={styles.profileImg} />
            ) : (
              <div className={styles.defaultAvatar}>
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <circle cx="20" cy="20" r="20" fill="#E5E7EB" />
                  <path d="M20 20C23.3 20 26 17.3 26 14C26 10.7 23.3 8 20 8C16.7 8 14 10.7 14 14C14 17.3 16.7 20 20 20Z" fill="#9CA3AF" />
                  <path d="M20 22C14.5 22 10 26.5 10 32H30C30 26.5 25.5 22 20 22Z" fill="#9CA3AF" />
                </svg>
              </div>
            )}
          </div>
          <button type="button" className={styles.changePhotoBtn} onClick={triggerFileInput}>
            Upload Photo
          </button>
          <input
            id="profileImageInput"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ display: 'none' }}
          />
        </div>
        <div className={styles.userInfo}>
          <h2 className={styles.userName}>{formData.name || 'New User'}</h2>
        </div>
      </div>

      {/* Form */}
      <form className={styles.formContainer} onSubmit={handleSubmit}>
        {/* Project Dropdown */}
        <div className={styles.inputGroup} style={{ marginBottom: "20px" }}>
          <label>Project</label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
          >
            <option value="Telstra">Telstra</option>
            <option value="Starhub">Starhub</option>
            <option value="Measat">Measat</option>
          </select>
        </div>

        {/* Dynamic Fields */}
        <div className={styles.formGrid}>
          {Object.entries(getActiveFields()).map(([key, label]) => (
            <div className={styles.inputGroup} key={key}>
              <label htmlFor={key}>
                {label}
                {(key === 'sapId' || key === 'name' || key === 'password' || 
                  (key === 'did' && selectedProject === 'Telstra')) && (
                  <span style={{ color: 'red', marginLeft: '4px' }}>*</span>
                )}
              </label>
              <input
                id={key}
                type={key.toLowerCase().includes('date') ? 'date' : key === 'password' ? 'password' : 'text'}
                name={key}
                value={formData[key] || ''}
                onChange={(e) => handleChange(e, key)}
                placeholder={`Enter ${label}`}
                required={key === 'sapId' || key === 'name' || key === 'password' || 
                         (key === 'did' && selectedProject === 'Telstra')}
              />
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div style={{ marginTop: 20, display: 'flex', gap: 10, alignItems: 'center' }}>
          <button type="submit" className={styles.submitButton} disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
          <button
            type="button"
            className={styles.cancelButton}
            disabled={loading}
            onClick={() => {
              setFormData({});
              setProfileImage(null);
              setMessage('');
            }}
          >
            Clear
          </button>
        </div>

        {message && (
          <p className={`${styles.message} ${message.includes('✅') ? styles.successMessage : styles.errorMessage}`}>
            {message}
          </p>
        )}
      </form>
    </div>
  );
};

export default Register;
