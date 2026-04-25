import { MdDashboard, MdManageAccounts, MdVideoLibrary, MdAnalytics, MdSettings } from "react-icons/md";
import { RiAdminFill } from "react-icons/ri";

const links = [
    { name: "Dashboard", key: "dashboard", icon: MdDashboard },
    { name: "Manage Users", key: "manage_users", icon: MdManageAccounts },
    { name: "Manage Admins", key: "manage_admins", icon: RiAdminFill },
    { name: "Manage Sessions", key: "manage_sessions", icon: MdVideoLibrary },
    { name: "Feedbacks", key: "feedbacks", icon: MdAnalytics },
    { name: "Settings", key: "settings", icon: MdSettings },
];

interface SidebarProps {
    activePage: string;
    changeTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, changeTab }) => {
    return (
        <aside className="col-span-10 h-full lg:col-span-2">
            <div className="sticky top-0 flex h-full flex-col overflow-hidden rounded-[2rem] border border-white/70 bg-white/70 py-8 shadow-sm backdrop-blur-sm">

                <div className="flex-1 space-y-2 overflow-y-auto custom-scrollbar px-2">
                    {links.map((link) => {
                        const Icon = link.icon;
                        return (
                            <button
                                key={link.key}
                                onClick={() => changeTab(link.key)}
                                className={`flex items-center gap-4 px-8 py-4 text-sm font-medium w-full text-left rounded-full mx- transition-colors ${
                                    activePage === link.key
                                        ? "bg-[#8b5cf6]/10 text-[#8b5cf6]"
                                        : "text-gray-500 hover:bg-white/40"
                                }`}
                            >
                                <Icon className="text-lg" />
                                {link.name}
                            </button>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
