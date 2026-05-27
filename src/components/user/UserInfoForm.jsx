import { useState, useEffect, useCallback } from 'react';
import styles from './UserInfoForm.module.css';
import { useAuth } from '../../contexts/AuthContext';

// Project-specific field labels
const telstraFields = {
  sapId: "HCL SAP ID",
  did: "DID",
  name: "Name",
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

// Non-editable fields across projects
const nonEditableFields = [
  'sapId',                  // HCL SAP ID
  'did',                    // Direct Inward Dialing (Telstra)
  'telstraContingentNumber',// Telstra Contingent No
  'hclMailId',              // HCL Mail ID
  'telstraEmailId',         // Telstra Email ID
  'starhubEmployeeId',      // Starhub Employee ID
  'starhubEmailId',         // Starhub Email ID
  'measatEmployeeNo',       // Measat Employee No
  'measatEmailId'           // Measat Email ID
];

const UserInfoForm = () => {
  const { user, setUser } = useAuth();
  const [formData, setFormData] = useState({});
  const [originalFormData, setOriginalFormData] = useState({});
  const [profileImage, setProfileImage] = useState(null);
  const [isEditable, setIsEditable] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const [selectedProject, setSelectedProject] = useState('Telstra');

  const getActiveFields = () => {
    if (selectedProject === 'Starhub') return starhubFields;
    if (selectedProject === 'Measat') return measatFields;
    return telstraFields;
  };

  const fetchUserProfile = useCallback(async () => {
    if (!user?.sapId || !isInitialLoad) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/user/getprofile?sapId=${user.sapId}`);
      const data = await res.json();

      if (res.ok) {
        const normalizedData = {};
        for (const [key, value] of Object.entries(data)) {
          if (key === 'dateOfBirth' && value) {
            const date = new Date(value);
            if (!isNaN(date.getTime())) {
              normalizedData.dateOfBirth = date.toISOString().split('T')[0];
            }
          } else {
            normalizedData[key] = value;
          }
        }
        setFormData(normalizedData);
        setOriginalFormData(normalizedData);
        if (normalizedData.profilePicture) {
          setProfileImage(normalizedData.profilePicture);
        }
        if (normalizedData.project) {
          setSelectedProject(normalizedData.project);
        }
      } else {
        setMessage('❌ Failed to load profile');
      }
    } catch (err) {
      setMessage('❌ Error loading profile');
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
    }
  }, [user, isInitialLoad]);

  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  const handleChange = (e, key) => {
    setFormData({ ...formData, [key]: e.target.value });
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage('❌ Image size should be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Image = e.target.result;
        setProfileImage(base64Image);
        setFormData((prev) => ({ ...prev, profilePicture: base64Image }));
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    if (!isEditable) return;
    document.getElementById('profileImageInput').click();
  };

  const handleEdit = () => {
    setIsEditable(true);
    setMessage('');
  };

  const handleCancel = () => {
    setIsEditable(false);
    setFormData(originalFormData);
    setProfileImage(originalFormData.profilePicture || null);
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    console.log(' Starting profile update');
    console.log(' Form data:', formData);
    console.log(' Selected project:', selectedProject);

    try {
        const sapIdToUse = user?.sapId || formData?.sapId;
        if (!sapIdToUse) {
        setMessage('❌ SAP ID not found. Please login again.');
        return;
        }

        // Get the correct field mappings based on selected project
        const activeFields = getActiveFields();
        console.log(' Active field mappings:', activeFields);

        const dataToUpdate = {};
        const excludeFields = ['_id', '__v', 'createdAt', 'updatedAt'];

        // Convert database field names to frontend labels using your existing mappings
        for (const [dbFieldName, value] of Object.entries(formData)) {
        if (excludeFields.includes(dbFieldName) || value === undefined || value === null || value === '') {
            continue;
        }
        
        // Find the frontend label for this database field
        const frontendLabel = activeFields[dbFieldName];
        if (frontendLabel) {
            dataToUpdate[frontendLabel] = value;
            console.log(`Mapped: ${dbFieldName} -> ${frontendLabel} = ${value}`);
        } else {
            console.warn(`No mapping found for field: ${dbFieldName}`);
        }
        }

        // Ensure SAP ID is always included with the correct label
        dataToUpdate["HCL SAP ID"] = sapIdToUse;
        
        // Add profile picture if exists
        if (profileImage) {
        dataToUpdate["Profile Picture"] = profileImage;
        }

        console.log('Final data being sent to backend:', dataToUpdate);

        const res = await fetch('/api/user/updateprofile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToUpdate)
        });

        console.log(' Response status:', res.status);
        const responseData = await res.json();
        console.log(' Response data:', responseData);

        if (res.ok) {
        const updatedUser = { ...user, profilePicture: profileImage };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setMessage('✅ Profile updated successfully');
        setIsEditable(false);
        setOriginalFormData({ ...formData, profilePicture: profileImage });
        setTimeout(() => setMessage(''), 3000);
        } else {
        console.error('❌ Update failed:', responseData);
        setMessage(`❌ ${responseData.message || 'Update failed'}`);
        }
    } catch (error) {
        console.error(' Network error:', error);
        setMessage('❌ An error occurred while updating profile.');
    } finally {
        setLoading(false);
    }
    };

  if (!user?.sapId || (Object.keys(formData).length === 0 && loading)) {
    return <div className={styles.pageContainer}>Loading profile...</div>;
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.profileSection}>
        <div className={styles.profileImageContainer}>
          <div className={styles.profileImage} onClick={triggerFileInput}>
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
          {isEditable && (
            <button type="button" className={styles.changePhotoBtn} onClick={triggerFileInput}>
              Change Photo
            </button>
          )}
          <input
            id="profileImageInput"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ display: 'none' }}
            disabled={!isEditable}
          />
        </div>
        <div className={styles.userInfo}>
          <h2 className={styles.userName}>{formData.name || 'User'}</h2>
          {!isEditable && (
            <button
              type="button"
              onClick={handleEdit}
              className={styles.editProfileBtn}
              disabled={loading}
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      <form className={styles.formContainer} onSubmit={handleSubmit}>
        {/* Project selector */}
        <div className={`${styles.inputGroup} ${styles.projectDropdown}`}>
          <label>Project</label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            disabled={!isEditable}
          >
            <option value="Telstra">Telstra</option>
            <option value="Starhub">Starhub</option>
            <option value="Measat">Measat</option>
          </select>
        </div>

        <div className={styles.formGrid}>
          {Object.entries(getActiveFields()).map(([key, label]) => (
            <div className={styles.inputGroup} key={key}>
              <label>{label}</label>
              <input
                type={key === 'dateOfBirth' ? 'date' : 'text'}
                name={key}
                value={formData[key] || ''}
                readOnly={!isEditable || nonEditableFields.includes(key)}
                onChange={(e) => handleChange(e, key)}
                placeholder={isEditable && !nonEditableFields.includes(key) ? `Enter ${label}` : ''}
                className={nonEditableFields.includes(key) ? styles.readOnlyField : ''}
              />
            </div>
          ))}
        </div>

        {isEditable && (
          <div style={{ marginTop: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button type="submit" className={styles.submitButton} disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={handleCancel} className={styles.cancelButton} disabled={loading}>
              Cancel
            </button>
          </div>
        )}
        {message && (
          <p className={`${styles.message} ${message.includes('✅') ? styles.successMessage : styles.errorMessage}`}>
            {message}
          </p>
        )}
      </form>
    </div>
  );
};

export default UserInfoForm;
