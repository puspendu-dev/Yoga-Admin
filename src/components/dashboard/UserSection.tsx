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

const getProfileImageUrl = (path?: string) => {
    const BASE_URL = axiosInstance.defaults.baseURL || "http://localhost:8000";

    if (!path) {
        return "https://img.freepik.com/free-vector/blue-circle-with-white-user_78370-4707.jpg";
    }

    if (path.startsWith("http")) {
        return path;
    }

    return `${BASE_URL}${path}`;
};



const UserSection = () => {
    const [search, setSearch] = useState("");
    const [users, setUsers] = useState<User[]>();
    const [loading, setLoading] = useState(false);
    const [openCreateUserModal, setOpenCreateUserModal] = useState(false);
    const [openDeleteUserModal, setOpenDeleteUserModal] = useState<string | null>(null);
    const [loadingCreateUser, setLoadingCreateUser] = useState(false);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get("/admin/users");
            if (response.status === 200) {
                setUsers(response.data);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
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
                    src={getProfileImageUrl(row.profile_picture)}
                    alt={row.name}
                    className="w-12 h-12 rounded-2xl object-cover shadow-sm ring-2 ring-white"
                />
            ),
            headerClassName: "w-24",
            cellClassName: "w-24",
        },
        { header: "Name", accessor: "name" },
        { header: "Email", accessor: "email" },
        { header: "Height", accessor: "height", render: (row: User) => `${row.height} cm` },
        { header: "Weight", accessor: "weight", render: (row: User) => `${row.weight} kg` },
        { header: "Age", accessor: "age" },
        { header: "Gender", accessor: "gender" },
        { header: "Contact", accessor: "contact_no" },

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
        height: "",
        weight: "",
        age: "",
        gender: "",
        contact_no: "",
    });
    const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null);
    const [profilePicturePreview, setProfilePicturePreview] = useState<string>("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setProfilePictureFile(file);
        if (file) {
            setProfilePicturePreview(URL.createObjectURL(file));
        } else {
            setProfilePicturePreview("");
        }
    };

    const resetCreateForm = () => {
        setFormData({ name: "", email: "", password: "", confirmPassword: "", height: "", weight: "", age: "", gender: "", contact_no: "" });
        setProfilePictureFile(null);
        setProfilePicturePreview("");
    };

    const handleCreateUser = async () => {
        if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword || !formData.age || !formData.gender || !formData.contact_no || !formData.height || !formData.weight) {
            alert("Please fill all fields");
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            alert("Passwords do not match");
            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            alert("Please enter a valid email address");
            return;
        }

        setLoadingCreateUser(true);
        try {
            const response = await axiosInstance.post("/admin/add-user", formData);
            if (response.status === 200) {
                const userId: string | undefined = response.data?.user_id;

                // Upload profile picture if one was selected
                if (profilePictureFile && userId) {
                    const fd = new FormData();
                    fd.append("file", profilePictureFile);
                    await axiosInstance.post(`/admin/upload-user-profile-picture/${userId}`, fd, {
                        headers: { "Content-Type": "multipart/form-data" },
                    });
                }

                toast.success("User created successfully");
                setOpenCreateUserModal(false);
                resetCreateForm();
                fetchUsers();
            }
        } catch (error) {
            console.error("Error creating user:", error);
            alert("Error creating user");
        } finally {
            setLoadingCreateUser(false);
        }
    };

    const handleDeleteUser = async (email: string | null) => {
        if (email === null) return;
        try {
            setLoadingCreateUser(true);
            const response = await axiosInstance.delete(`/admin/delete-user/${email}`);
            if (response.status === 200) {
                toast.success("User deleted successfully");
                setOpenDeleteUserModal(null);
                fetchUsers(); // Refresh the user list
            }
        } catch (error) {
            console.error("Error deleting user:", error);
            alert("Error deleting user");
        } finally {
            setLoadingCreateUser(false);
        }
    };


    return (
        <section className="flex h-full min-h-full flex-col overflow-hidden">
            <div className="sticky top-0 z-10 flex flex-col justify-between gap-4 border-b border-black/5 bg-white/75 px-8 pb-6 pt-8 backdrop-blur-sm md:flex-row md:items-center">
                <div>
                    <h2 className="text-3xl mb-2 font-bold text-[#1a1a1a]">User Directory</h2>
                    <p className="text-sm text-gray-500">Overview of all active staffs</p>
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
                        Add New user
                        <BiPlus className="text-gray-500" />
                    </button>
                </div>
            </div>

            <div className="flex flex-1 min-h-0 flex-col px-8 pb-8 pt-6">
                <CustomTable columns={columns} data={filteredUsers} itemsPerPage={10} loading={loading} />
            </div>

            <CustomModal
                isOpen={openCreateUserModal}
                onClose={() => { setOpenCreateUserModal(false); resetCreateForm(); }}
                title="Create New User"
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
                                    <span>Creating User...</span>
                                </>
                            ) : ("Create User")}
                        </button>
                    </>
                }
            >
                <div className="max-w-3xl mx-auto space-y-6">

                    {/* Profile Picture */}
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 flex items-center justify-center shrink-0 ring-2 ring-gray-200">
                            {profilePicturePreview ? (
                                <img src={profilePicturePreview} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-2xl text-gray-400">📷</span>
                            )}
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-sm text-gray-700 transition-colors w-fit">
                                {profilePicturePreview ? "Change picture" : "Choose picture (optional)"}
                                <input
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png,image/webp"
                                    className="hidden"
                                    onChange={handleProfilePictureChange}
                                />
                            </label>
                            {profilePicturePreview && (
                                <button
                                    type="button"
                                    className="text-xs text-red-500 hover:text-red-700 text-left w-fit"
                                    onClick={() => { setProfilePictureFile(null); setProfilePicturePreview(""); }}
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    </div>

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

                    {/* Height, Weight, Age */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input
                            type="number"
                            name="height"
                            placeholder="Height (cm)"
                            value={formData.height}
                            onChange={handleChange}
                            className="w-full p-3 rounded-xl border border-gray-300 focus:ring-1 focus:ring-blue-500"
                        />
                        <input
                            type="number"
                            name="weight"
                            placeholder="Weight (kg)"
                            value={formData.weight}
                            onChange={handleChange}
                            className="w-full p-3 rounded-xl border border-gray-300 focus:ring-1 focus:ring-blue-500"
                        />
                        <input
                            type="number"
                            name="age"
                            placeholder="Age"
                            value={formData.age}
                            onChange={handleChange}
                            className="w-full p-3 rounded-xl border border-gray-300 focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                    {/* Contact No & Gender */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            type="text"
                            name="contact_no"
                            placeholder="Contact Number"
                            value={formData.contact_no}
                            onChange={handleChange}
                            className="w-full p-3 rounded-xl border border-gray-300 focus:ring-1 focus:ring-blue-500"
                        />
                        <select
                            name="gender"
                            value={formData.gender}
                            onChange={handleChange}
                            className="w-full p-3 rounded-xl border border-gray-300 focus:ring-1 focus:ring-blue-500"
                            required
                        >
                            <option value="">Select Gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                </div>
            </CustomModal>
            <CustomModal
                isOpen={openDeleteUserModal !== null}
                onClose={() => setOpenDeleteUserModal(null)}
                title="Delete User"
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
                                    <span>Deleting User...</span>
                                </>
                            ) : ("Delete User")}
                        </button>
                    </>
                }
            >
                <div

                    className=" max-w-full mx-auto space-y-6"
                >
                    Are you Sure you want to delete user with email: <span className="font-bold">{openDeleteUserModal}</span> ? This action cannot be undone !
                </div>
            </CustomModal>
        </section>
    );
};

export default UserSection;
