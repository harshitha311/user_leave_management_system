import { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async (sapId) => {
    try {
      const res = await fetch(`/api/user/getprofile?sapId=${sapId}`);
      if (!res.ok) throw new Error("Failed to fetch profile");
      const data = await res.json();
      setUser(data);
      localStorage.setItem('user', JSON.stringify(data));
    } catch (error) {
      console.error("Error fetching fresh profile:", error);
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = Cookies.get('token');

    if (token) {
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);

        // ✅ ALWAYS refetch from backend to ensure freshness
        if (parsed?.sapId) fetchUserProfile(parsed.sapId);
      }
    } else {
      setUser(null);
    }

    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem('user');
    Cookies.remove('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
