import { FiUsers } from "react-icons/fi";
import { MdOutlineFeedback } from "react-icons/md";
import { BsActivity } from "react-icons/bs";
import { RiUserAddLine } from "react-icons/ri";
import { FaSpinner } from "react-icons/fa6";
import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axios";

const DashboardSection = () => {
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [activeSessions, setActiveSessions] = useState<number>(0);
const [loadingSessions, setLoadingSessions] = useState<boolean>(true);

  const fetchTotalUsers = async () => {
    try {
      setLoadingUsers(true);
      const response = await axiosInstance.get("/admin/users");

      if (response.status === 200) {
        setTotalUsers(response.data.length);
      }
    } catch (error) {
      console.error("Error fetching total users:", error);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchActiveSessions = async () => {
  try {
    setLoadingSessions(true);

    const response = await axiosInstance.get("/admin/total-sessions");

    if (response.status === 200) {
      setActiveSessions(response.data.total_sessions || 0);
    }

  } catch (error) {
    console.error("Error fetching total sessions:", error);
    setActiveSessions(0);
  } finally {
    setLoadingSessions(false);
  }
};

  useEffect(() => {
    fetchTotalUsers();
    fetchActiveSessions();
  }, []);

  return (
    <section className="flex h-full min-h-full flex-col overflow-hidden">
      <div className="sticky top-0 z-10 border-b border-black/5 bg-white/75 px-8 pb-6 pt-8 backdrop-blur-sm">
        <h2 className="text-3xl font-bold text-[#1a1a1a] mb-2">
          Dashboard Overview
        </h2>
        <p className="text-sm text-gray-500">
          Analytics & system insights
        </p>
      </div>

      <div className="custom-scrollbar flex-1 overflow-y-auto px-8 pb-8 pt-6">
        {/* KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">

        <KpiCard
          title="Total Users"
          value={
            loadingUsers ? (
              <div className="flex items-center gap-2">
                <FaSpinner className="animate-spin text-sm" />
                <span className="text-sm">Loading...</span>
              </div>
            ) : (
              totalUsers.toLocaleString()
            )
          }
          growth="+0%"
          icon={<FiUsers size={22} />}
          bg="bg-purple-50"
          text="text-purple-600"
        />

        <KpiCard
          title="Active Sessions"
          value={
            loadingSessions ? (
              <div className="flex items-center gap-2">
                <FaSpinner className="animate-spin text-sm" />
                <span className="text-sm">Loading...</span>
              </div>
            ) : (
              activeSessions.toLocaleString()
            )
          }
          growth="+0%"
          icon={<BsActivity size={22} />}
          bg="bg-green-50"
          text="text-green-600"
        />

        {/* <KpiCard
          title="New Users (Month)"
          value="450"
          growth="0%"
          icon={<RiUserAddLine size={22} />}
          bg="bg-blue-50"
          text="text-blue-600"
        />

        <KpiCard
          title="Total Feedbacks"
          value="89"
          growth="+2%"
          icon={<MdOutlineFeedback size={22} />}
          bg="bg-orange-50"
          text="text-orange-600"
        /> */}

        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-10">

        <div className="xl:col-span-2 bg-white rounded-2xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-6">
            User Growth Analytics
          </h3>
          <div className="h-[260px] bg-gradient-to-r from-purple-100 to-indigo-100 rounded-xl flex items-center justify-center text-gray-500">
            Line Chart Here
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-6">
            Sessions Per Week
          </h3>
          <div className="h-[260px] bg-gradient-to-r from-green-100 to-emerald-100 rounded-xl flex items-center justify-center text-gray-500">
            Bar Chart Here
          </div>
        </div>

        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">
            Recent Activity
          </h3>

          <div className="space-y-4">
            <ActivityItem text="New user registered" />
            <ActivityItem text="Session created successfully" />
            <ActivityItem text="Admin updated profile" />
          </div>
        </div>

        {/* System Status */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">
            System Status
          </h3>

          <div className="space-y-3">
            <StatusItem label="Main Server" status="Online" />
            <StatusItem label="Database" status="Healthy" />
            <StatusItem label="Last Backup" status="2 hours ago" />
          </div>
        </div>

        </div>
      </div>
    </section>
  );
};

export default DashboardSection;



/* ---------------- KPI CARD ---------------- */

const KpiCard = ({ title, value, growth, icon, bg, text }: any) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border hover:shadow-md transition-all duration-300">
    <div className="flex justify-between items-center mb-4">
      <div className={`p-3 rounded-xl ${bg} ${text}`}>
        {icon}
      </div>
      <span className="text-sm font-semibold text-green-600">
        {growth}
      </span>
    </div>

    <h4 className="text-sm text-gray-500 mb-1">{title}</h4>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
  </div>
);


/* ---------------- Activity Item ---------------- */

const ActivityItem = ({ text }: any) => (
  <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl">
    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
    <p className="text-sm text-gray-700">{text}</p>
  </div>
);


/* ---------------- Status Item ---------------- */

const StatusItem = ({ label, status }: any) => (
  <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
    <p className="text-sm text-gray-700">{label}</p>
    <span className="text-sm font-semibold text-green-600">
      {status}
    </span>
  </div>
);
