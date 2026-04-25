import { useEffect, useState } from "react";
import CustomTable from "../ui/CustomTable";
import { FiSearch } from "react-icons/fi";
import { BiPlus } from "react-icons/bi";
import axiosInstance from "../../utils/axios";
import CustomModal from "../ui/CustomModal";
import { FaSpinner } from "react-icons/fa6";
import toast from "react-hot-toast";

interface User {
    id: string;
    name: string;
    email: string;
    profile_picture: string;
    height: number;
    weight: number;
    age: number;
    gender: string;
    contact_no: number;
    created_at: string;
}



const AdminSection = () => {
    const [search, setSearch] = useState("");
    const [users, setUsers] = useState<User[]>();
    const [loading, setLoading] = useState(false);
    const [openCreateUserModal, setOpenCreateUserModal] = useState(false);
    const [openDeleteUserModal, setOpenDeleteUserModal] = useState<string | null>(null);
    const [loadingCreateUser, setLoadingCreateUser] = useState(false);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get("/admin/list-admins");
            if (response.status === 200) {
                setUsers(response.data);
            }
        } catch (error) {
            console.error("Error fetching admins:", error);
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        fetchUsers();
    }, [])

    // Search across all users
    const filteredUsers: any = users?.filter(
        (u) =>
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase())
    );

    const columns = [
        {
            header: "Profile",
            accessor: "profile_picture",
            render: (row: User) => (
                <img
                    src={row.profile_picture}
                    alt={row.name}
                    className="w-12 h-12 rounded-2xl object-cover shadow-sm ring-2 ring-white"
                />
            ),
            headerClassName: "w-24",
            cellClassName: "w-24",
        },
        { header: "Name", accessor: "name" },
        { header: "Email", accessor: "email" },

        {
            header: "Actions",
            accessor: "id",
            render: (row: User) => (
                <div className="flex justify-center">
                    <button
                        className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all shadow-sm"
                        onClick={() => setOpenDeleteUserModal(row.email)}
                    >
                        Delete
                    </button>
                </div>
            ),
            headerClassName: "text-center w-32",
            cellClassName: "text-center w-32",
        },
    ];

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleCreateUser = async () => {
        //handle validation for all fileds, non empty, valid email format, password match etc
        if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
            alert("Please fill all fields");
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            alert("Please enter a valid email address");
            return;
        }

        setLoadingCreateUser(true);
        try {
            const response = await axiosInstance.post("/admin/add-admin", formData);
            if (response.status === 200) {
                toast.success("Admin created successfully");
                setOpenCreateUserModal(false);
                fetchUsers(); // Refresh the user list
            }
        } catch (error) {
            console.error("Error creating admin:", error);
            alert("Error creating admin");
        } finally {
            setLoadingCreateUser(false);
        }
    };

    const handleDeleteUser = async (email: string | null) => {
        if (email === null) return;
        try {
            setLoadingCreateUser(true);
            const response = await axiosInstance.delete(`/admin/delete-admin/${email}`);
            if (response.status === 200) {
                toast.success("Admin deleted successfully");
                setOpenDeleteUserModal(null);
                fetchUsers(); // Refresh the user list
            }
        } catch (error) {
            console.error("Error deleting admin:", error);
            alert("Error deleting admin");
        } finally {
            setLoadingCreateUser(false);
        }
    };


    return (
        <section className="flex h-full min-h-full flex-col overflow-hidden">
            <div className="sticky top-0 z-10 flex flex-col justify-between gap-4 border-b border-black/5 bg-white/75 px-8 pb-6 pt-8 backdrop-blur-sm md:flex-row md:items-center">
                <div>
                    <h2 className="text-3xl mb-2 font-bold text-[#1a1a1a]">Admin Directory</h2>
                    <p className="text-sm text-gray-500">Overview of all active admins</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative min-w-[300px]">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            className="w-full pl-10 pr-4 py-2.5 bg-white/60 border rounded-2xl text-sm  placeholder:text-gray-400"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <button onClick={() => setOpenCreateUserModal(true)} className="flex gap-3 items-center bg-[#6e30e8]/10 text-[#6e30e8] p-2.5  rounded-2xl hover:bg-[#6e30e8/30] transition-colors text-sm border border-[#6e30e8]">
                        Add New Admin
                        <BiPlus className="text-gray-500" />
                    </button>
                </div>
            </div>

            <div className="flex flex-1 min-h-0 flex-col px-8 pb-8 pt-6">
                <CustomTable columns={columns} data={filteredUsers} itemsPerPage={10} loading={loading} />
            </div>

            <CustomModal
                isOpen={openCreateUserModal}
                onClose={() => setOpenCreateUserModal(false)}
                title="Create New Admin"
                footer={
                    <>
                        <button
                            className="px-4 py-2 rounded-lg bg-gray-200"
                            onClick={() => setOpenCreateUserModal(false)}
                        >
                            Cancel
                        </button>
                        <button disabled={loadingCreateUser} onClick={handleCreateUser} className="px-4 py-2 rounded-lg bg-red-600 text-white flex items-center gap-2">
                            {loadingCreateUser ? (
                                <>
                                    <FaSpinner className="animate-spin text-lg" />
                                    <span>Creating Admin...</span>
                                </>
                            ) : ("Create Admin")}
                        </button>
                    </>
                }
            >
                <div

                    className=" max-w-3xl mx-auto space-y-6"
                >


                    {/* Name */}
                    <div>
                        <input
                            type="text"
                            name="name"
                            placeholder="Full Name"
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full p-3 rounded-xl border border-gray-300 focus:ring-1 focus:ring-blue-500"
                            required
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full p-3 rounded-xl border border-gray-300 focus:ring-1 focus:ring-blue-500"
                            required
                        />
                    </div>

                    {/* Password & Confirm Password */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full p-3 rounded-xl border border-gray-300 focus:ring-1 focus:ring-blue-500"
                            required
                        />
                        <input
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm Password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            className="w-full p-3 rounded-xl border border-gray-300 focus:ring-1 focus:ring-blue-500"
                            required
                        />
                    </div>


                </div>
            </CustomModal>
            <CustomModal
                isOpen={openDeleteUserModal !== null}
                onClose={() => setOpenDeleteUserModal(null)}
                title="Delete Admin"
                size="sm"
                footer={
                    <>
                        <button
                            className="px-4 py-2 rounded-lg bg-gray-200"
                            onClick={() => setOpenDeleteUserModal(null)}
                        >
                            Cancel
                        </button>
                        <button disabled={loadingCreateUser} onClick={() => handleDeleteUser(openDeleteUserModal)} className="px-4 py-2 rounded-lg bg-red-600 text-white flex items-center gap-2">
                            {loadingCreateUser ? (
                                <>
                                    <FaSpinner className="animate-spin text-lg" />
                                    <span>Deleting Admin...</span>
                                </>
                            ) : ("Delete Admin")}
                        </button>
                    </>
                }
            >
                <div

                    className=" max-w-full mx-auto space-y-6"
                >
                    Are you Sure you want to delete admin with email: <span className="font-bold">{openDeleteUserModal}</span> ? This action cannot be undone !
                </div>
            </CustomModal>
        </section>
    );
};

export default AdminSection;
