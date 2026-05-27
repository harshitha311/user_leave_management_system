import React, { useState, useCallback } from 'react';
import Image from 'next/image';
import styles from '../styles/TopNavBar.module.css';
import { useRouter } from 'next/router';
import { useAuth } from '../contexts/AuthContext';

const TopNavBar = ({ showUserInfo = true }) => {
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const router = useRouter();

  // Handle user sign out
  const handleSignOut = () => {
    setShowDropdown(false);
    logout();
    router.push('/auth/login');
  };

  // Navigate to dashboard on logo click
  const handleHclLogoClick = useCallback(() => {
    if (router.pathname.includes('/admin')) {
      router.push('/admin/adminpage');
    } else if (router.pathname.includes('/user')) {
      router.push('/user/userpage');
    }
  }, [router]);

  // Normalize role for correct case insensitive check
  const role = (user?.role || '').toLowerCase();

  return (
    <header className={styles.navbar} id="TopNavBar">
      <Image
        className={styles.hclLogo}
        width={139}
        height={51}
        alt="HCL Logo"
        src="/hcl-logo.png"
        unoptimized
        onClick={handleHclLogoClick}
        style={{ cursor: 'pointer' }}
      />

      <div className={styles.navback} />
      <Image
        className={styles.navsep}
        width={40}
        height={40}
        alt="Separator"
        src="/separator.svg"
      />

      {showUserInfo && (
        <div className={styles.adminContainer}>
          <button
            className={styles.admindetails}
            id="loginDetails"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <Image
              className={styles.profileImage}
              width={35}
              height={35}
              alt="User Profile"
              src={user?.profilePicture && user?.profilePicture.trim() !== '' ? user.profilePicture : "/profile.png"}
              unoptimized
              onError={(e) => {
                e.currentTarget.src = "/profile.png"; // fallback
                console.warn("Failed to load user image. Falling back to /profile.png");
              }}
            />

            <div className={styles.adminAdmindomainin}>
              <p className={styles.p}>{user?.name || 'User'}</p>
              <p className={styles.p}>{user?.sapId || 'SAP ID'}</p>
            </div>
          </button>

          {showDropdown && (
            <div className={styles.dropdown}>
              <div className={styles.dropdownContent}>
                {role === 'user' ? (
                  <>
                    <div className={styles.dropdownUser}>
                      <Image
                        className={styles.dropdownProfile}
                        width={35}
                        height={35}
                        alt="User"
                        src={user?.profilePicture && user?.profilePicture.trim() !== '' ? user.profilePicture : "/profile.png"}
                        unoptimized
                        onError={(e) => {
                          e.currentTarget.src = "/profile.png"; // fallback
                          console.warn("Failed to load dropdown profile image, fallback used.");
                        }}
                      />

                      <div className={styles.dropdownUserInfo}>
                        <p>{user?.name || 'User'}</p>
                        <p>{user?.sapId || 'SAP ID'}</p>
                      </div>
                    </div>

                    <div className={styles.dropdownLinks}>
                      <button
                        onClick={() => {
                          setShowDropdown(false);
                          router.push('/user/profile');
                        }}
                      >
                        <Image
                          src={user?.profilePicture && user.profilePicture.trim() !== '' ? user.profilePicture : '/profile.png'}
                          alt="User Icon"
                          width={16}
                          height={16}
                          className={styles.icon}
                          unoptimized
                          onError={(e) => {
                            e.currentTarget.src = "/profile.png";
                          }}
                        />
                        <span>User Profile</span>
                      </button>

                      <button className={styles.signOutButton} onClick={handleSignOut}>
                        <Image
                          width={20}
                          height={20}
                          alt="Sign Out"
                          src="/logOut.svg"
                        />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className={styles.dropdownLinks}>
                    <button className={styles.signOutButton} onClick={handleSignOut}>
                      <Image
                        width={20}
                        height={20}
                        alt="Sign Out"
                        src="/logOut.svg"
                      />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default TopNavBar;
