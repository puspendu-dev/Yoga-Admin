import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import UserSection from "../components/dashboard/UserSection";
import DashboardSection from "../components/dashboard/DashboardSection";
import AdminSection from "../components/dashboard/AdminSection";
import SessionSection from "../components/dashboard/SessionSection";

const Dashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Get tab from URL (default = dashboard)
  const activeTab = searchParams.get("tab") || "dashboard";

  // Change tab function (updates URL)
  const changeTab = (tabKey: string) => {
    setSearchParams({ tab: tabKey });
  };

  // Map tab keys directly to components
  const pages: any = {
    dashboard: <DashboardSection />,
    manage_users: <UserSection />,
    manage_admins: <AdminSection />,
    manage_sessions: <SessionSection />,
    feedbacks: <div className="min-h-full p-8">Feedbacks Section</div>,
    settings: <div className="min-h-full p-8">Settings Section</div>,
  };

  return (
    <div className="w-full min-h-screen">
      <Navbar />

      <div className="mx-auto grid h-[calc(100vh-5.5rem)] max-w-full grid-cols-10 gap-8 overflow-hidden p-8">
        <Sidebar activePage={activeTab} changeTab={changeTab} />

        <main className="col-span-10 h-full overflow-hidden lg:col-span-8">
          <section className="flex h-full flex-col overflow-hidden rounded-[2.5rem] border border-white/70 bg-white/65 shadow-sm backdrop-blur-sm">
            {pages[activeTab] || <DashboardSection />}
          </section>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
