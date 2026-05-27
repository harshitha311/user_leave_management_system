import TopNavBar from '@/components/TopNavBar';
import UserInfoForm from '@/components/user/UserInfoForm';
import styles from '@/styles/user/userpage.module.css';

export default function ProfilePage() {
  return (
    <div className={styles.dashboard}>
      <TopNavBar />
      <main className={styles.mainContent}>
        <div className={styles.pageCard}>
          <UserInfoForm />
        </div>
      </main>
    </div>
  );
}
