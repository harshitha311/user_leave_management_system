import TopNavBar from '@/components/TopNavBar';
import Register from '@/components/user/register';
import styles from '@/styles/user/userpage.module.css';

export default function ProfilePage() {
  return (
    <div className={styles.dashboard}>
      {/* Logo only navbar, no user info */}
      <TopNavBar showUserInfo={false} />

      <main className={styles.mainContent} style={{ marginLeft: 0, paddingTop: '100px' }}>
        {/* No sidebar here, so main content can take full width */}

        <div className={styles.pageCard}>
          <Register />
        </div>
      </main>
    </div>
  );
}
