import { connectDB } from '@/server/config/db';
import LeaveRequest from '@/server/models/LeaveRequest';
import Employee from '@/server/models/Employee'; // ✅ import Employee model

// Helper function to format dates in 'dd-MMM-yyyy' format
function formatDate(date) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    await connectDB();
    
    const { sapId, startDate, endDate } = req.query;

    // ✅ Fetch employee details from Employee collection
    const employee = await Employee.findOne({ SAPID: sapId }).lean();
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Build query for leave requests
    let query = { SAPID: sapId };

    if (startDate && endDate) {
      query.from = { 
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Get leave requests
    const requests = await LeaveRequest.find(query).sort({ takenOn: -1 }).lean();

    // Format requests and include employee info
    const formattedRequests = requests.map(request => ({
      id: request.ID,
      name: employee.name,       // ✅ always from Employee collection
      sapId: employee.SAPID,
      leaveType: request.type,
      fromDate: formatDate(request.from),
      toDate: formatDate(request.to),
      requestedOn: formatDate(request.takenOn),
      cancelled: request.cancel === "1" ? "Yes" : "No"
    }));

    res.status(200).json({
      name: employee.name,
      sapId: employee.SAPID,
      requests: formattedRequests
    });

  } catch (error) {
    console.error('History fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}
