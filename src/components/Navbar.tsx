import { useState, useEffect } from "react";
import { MdArrowDropDown } from "react-icons/md";
import { useNavigate } from "react-router-dom";

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    profile_picture: string;
    created_at: string;
    password?: string;
}

const Navbar = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                console.error("Error parsing user from localStorage", e);
            }
        }
    }, []);
    const navigate = useNavigate()

    return (
        <nav className="sticky top-0 z-50 px-8 py-4 card-glass flex justify-between items-center border-b bg-white">
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gradient-to-tr from-wellness-teal to-wellness-lavender rounded-full flex items-center justify-center">
                    <span className="text-white text-2xl">LW</span>
                </div>
                <div>
                    <h1 className="text-xl font-serif font-bold tracking-tight text-[#1a1a1a]">
                        Wellness
                    </h1>
                    <p className="text-[10px] uppercase tracking-widest text-wellness-accent font-bold">
                        Admin User Management
                    </p>
                </div>
            </div>
            {user && (
                <div className="relative">
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="flex items-center gap-2 bg-white/60 px-4 py-2 rounded-full border border-white/50"
                    >
                        <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white shadow-sm">
                            <img
                                src={user.profile_picture}
                                alt={user.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <span className="text-sm font-medium">{user.name}</span>
                        <MdArrowDropDown className="text-gray-500 text-xl" />
                    </button>
                    {menuOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg overflow-hidden z-50">
                            <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100">
                                Account Settings
                            </button>
                            <button onClick={() => { localStorage.clear(); navigate('/') }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            )}
        </nav>
    );
};

export default Navbar;
