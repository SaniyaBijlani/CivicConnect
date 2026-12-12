// mockApi.js - Data Layer and Persistence Simulation

const INITIAL_COMPLAINTS = [
  {
    id: "NS-2026-071001",
    title: "Water pipeline leak on Main Road",
    description: "Massive water pipe leakage near Sector 4 main road. High pressure water is flooding the street and creating muddy patches. Hundreds of gallons of clean drinking water are being wasted.",
    department: "Water Supply",
    location: "Sector 4, Rohini, New Delhi",
    date: "2026-07-10",
    status: "Resolved",
    history: [
      { status: "Submitted", date: "2026-07-10 09:30 AM", comment: "Grievance received by system." },
      { status: "Reviewed", date: "2026-07-10 11:15 AM", comment: "Assigned to Jal Board maintenance inspector." },
      { status: "In Progress", date: "2026-07-10 02:00 PM", comment: "Repair crew dispatched to seal the high-pressure pipeline." },
      { status: "Resolved", date: "2026-07-10 06:30 PM", comment: "Leakage repaired with heavy-duty metal welding. Water flow normalized." }
    ],
    photoUrl: "https://images.unsplash.com/photo-1542013936693-8848e574047a?q=80&w=400&auto=format&fit=crop"
  },
  {
    id: "NS-2026-071120",
    title: "Dangerous pothole near Metro exit",
    description: "Deep pothole in the middle of the road near the metro station exit. Vehicles are constantly swerving to avoid it, posing a serious accident hazard especially during night hours.",
    department: "Roads & Potholes",
    location: "Metro Station Gate 2, Bengaluru",
    date: "2026-07-11",
    status: "In Progress",
    history: [
      { status: "Submitted", date: "2026-07-11 08:00 AM", comment: "Grievance received by system." },
      { status: "Reviewed", date: "2026-07-11 10:00 AM", comment: "Forwarded to Bruhat Bengaluru Mahanagara Palike (BBMP) Road Division." },
      { status: "In Progress", date: "2026-07-12 09:00 AM", comment: "PWD contractor filled the core with sub-base gravel. Asphalt patch alignment scheduled." }
    ],
    photoUrl: ""
  },
  {
    id: "NS-2026-071405",
    title: "Outage of 5 streetlights on Indiranagar 5th Cross",
    description: "Streetlights on the entire lane of 5th Cross Road are not working. The lane becomes pitch dark after 7 PM, creating safety concerns for women and elderly residents. Security risk is high.",
    department: "Electricity",
    location: "5th Cross Road, Indiranagar, Bengaluru",
    date: "2026-07-14",
    status: "Reviewed",
    history: [
      { status: "Submitted", date: "2026-07-14 11:20 PM", comment: "Grievance registered through Nagrik Setu portal." },
      { status: "Reviewed", date: "2026-07-15 10:30 AM", comment: "Acknowledged by BESCOM indiranagar sub-division. Assigned to field technician." }
    ],
    photoUrl: ""
  },
  {
    id: "NS-2026-071510",
    title: "Overflowing garbage dump outside block park",
    description: "Uncontrolled garbage pile piling up near public park entrance. Heavy stench is spreading, attracting stray dogs, cows, and insects. Civic workers haven't cleared this bin for the last 4 days.",
    department: "Sanitation & Waste",
    location: "Park Avenue Block C, Mumbai",
    date: "2026-07-15",
    status: "Submitted",
    history: [
      { status: "Submitted", date: "2026-07-15 03:45 PM", comment: "Grievance received. Dispatched automated alert to Ward Sanitation Inspector." }
    ],
    photoUrl: ""
  }
];

const DEPARTMENTS = [
  "Water Supply",
  "Roads & Potholes",
  "Electricity",
  "Sanitation & Waste",
  "General Administration"
];

// Helper to load complaints from local storage or set initial ones
const getLocalStorageComplaints = () => {
  const data = localStorage.getItem("nagrik_setu_complaints");
  if (!data) {
    localStorage.setItem("nagrik_setu_complaints", JSON.stringify(INITIAL_COMPLAINTS));
    return INITIAL_COMPLAINTS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_COMPLAINTS;
  }
};

const saveLocalStorageComplaints = (complaints) => {
  localStorage.setItem("nagrik_setu_complaints", JSON.stringify(complaints));
};

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export const mockApi = {
  // Fetch all complaints
  getComplaints: () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getLocalStorageComplaints());
      }, 300); // Simulate network latency
    });
  },

  // Add a new complaint (calls backend MiniLM + fuzzy classifier)
  addComplaint: async (complaintData) => {
    const complaints = getLocalStorageComplaints();
    const dateStr = new Date().toISOString().split("T")[0];
    const text = complaintData.description || complaintData.title || "";
    const location = complaintData.location || "Unknown";

    let ticketId;
    let department = complaintData.department || "General Administration";
    let status = "Submitted";

    try {
      const res = await fetch(`${API_BASE}/api/complaints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          location,
          citizen_name: complaintData.citizenName || null,
          citizen_contact: complaintData.citizenContact || null,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        ticketId = data.ticket_id;
        department = data.department || department;
      }
    } catch {
      // Fallback to local ID if backend is unreachable
    }

    if (!ticketId) {
      const dateObj = new Date();
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      const randId = Math.floor(100000 + Math.random() * 900000);
      ticketId = `NS-${year}-${month}${day}-${randId.toString().substring(0, 4)}`;
    }

    const newComplaint = {
      id: ticketId,
      title: complaintData.title || text.substring(0, 40) + "...",
      description: text,
      department,
      location,
      date: dateStr,
      status,
      history: [
        {
          status: "Submitted",
          date: new Date().toLocaleString(),
          comment: "Grievance successfully submitted and routed to the concerned department."
        }
      ],
      photoUrl: complaintData.photoUrl || ""
    };

    complaints.unshift(newComplaint);
    saveLocalStorageComplaints(complaints);
    return newComplaint;
  },

  // Calculate statistics
  getDashboardStats: (complaints) => {
    const total = complaints.length;
    const resolved = complaints.filter(c => c.status === "Resolved").length;
    const progress = complaints.filter(c => c.status === "In Progress").length;
    const reviewed = complaints.filter(c => c.status === "Reviewed").length;
    return { total, resolved, progress, reviewed };
  },

  // Mock department classifier
  classifyDepartment: (text) => {
    if (!text) return "General Administration";
    
    const input = text.toLowerCase();
    
    if (input.includes("water") || input.includes("leak") || input.includes("pipeline") || input.includes("sewage") || input.includes("drain") || input.includes("clog") || input.includes("pipe")) {
      return "Water Supply";
    }
    if (input.includes("pothole") || input.includes("road") || input.includes("street") || input.includes("highway") || input.includes("tarmac") || input.includes("tar") || input.includes("pavement")) {
      return "Roads & Potholes";
    }
    if (input.includes("electricity") || input.includes("streetlight") || input.includes("power") || input.includes("transformer") || input.includes("blackout") || input.includes("voltage") || input.includes("wire") || input.includes("current")) {
      return "Electricity";
    }
    if (input.includes("garbage") || input.includes("waste") || input.includes("sanitation") || input.includes("trash") || input.includes("dumping") || input.includes("litter") || input.includes("bin") || input.includes("stench")) {
      return "Sanitation & Waste";
    }
    
    return "General Administration";
  },

  getDepartments: () => DEPARTMENTS
};
