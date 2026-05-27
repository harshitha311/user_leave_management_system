import { connectDB } from '@/server/config/db';
import UserProfile from '@/server/models/userprofile';


export default async function handler(req, res) {
  const { method, query } = req;
  const { sapId } = query;

  await connectDB(); // ✅ Fixed here

  if (method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  if (!sapId) {
    return res.status(400).json({ message: 'SAP ID is required' });
  }

  try {
    const user = await UserProfile.findOne({ sapId });

    if (!user) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error('Error fetching profile:', error);
    return res.status(500).json({ message: 'Server error while fetching profile' });
  }
}
