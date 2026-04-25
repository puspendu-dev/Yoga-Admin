import { useState, type ReactNode } from "react";

interface Column {
    header: string;
    accessor: string; // key in data object
    render?: (row: any) => ReactNode; // optional custom render
    className?: string;
    headerClassName?: string;
    cellClassName?: string;
}

interface TableProps {
    columns: Column[];
    data: any[];
    itemsPerPage?: number;
    loading?: boolean;
}

const CustomTable: React.FC<TableProps> = ({ columns, data, itemsPerPage = 10, loading = false }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const totalPages = Math.ceil(data?.length / itemsPerPage);

    const handlePageChange = (page: number) => {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    };

    const paginatedData = data?.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    return (
        <div className="flex h-full min-h-0 flex-col">
            <div className="hide-scrollbar min-h-0 flex-1 overflow-auto rounded-3xl border border-primary bg-white">
                {loading ? (
                    // Loader Spinner
                    <div className="flex justify-center items-center h-40">
                        <div className="w-12 h-12 border-4 border-t-[#6e30e8] border-gray-200 rounded-full animate-spin"></div>
                    </div>
                ) : data?.length === 0 ? (
                    // No Data Message
                    <div className="flex justify-center items-center h-40 text-gray-500 font-medium">
                        No data available
                    </div>
                ) : (
                    <table className="min-w-full border-separate border-spacing-0 text-left">
                        <thead className="text-white">
                            <tr className="text-[11px] font-bold uppercase tracking-widest">
                                {columns.map((col) => (
                                    <th
                                        key={col.header}
                                        className={`sticky top-0 z-10 bg-[#6e30e8] px-4 py-4 align-middle first:pl-6 last:pr-6 ${col.className || ""} ${col.headerClassName || ""}`}
                                    >
                                        {col.header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {paginatedData?.map((row: any, index: number) => (
                                <tr key={index} className="group hover:bg-white/30 transition-colors">
                                    {columns?.map((col) => (
                                        <td
                                            key={col.accessor}
                                            className={`border-b border-primary px-4 py-4 align-middle text-sm text-gray-700 first:pl-6 last:pr-6 group-hover:bg-[#6e30e8]/10 ${col.className || ""} ${col.cellClassName || ""}`}
                                        >
                                            {col.render ? col.render(row) : row[col.accessor]}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pagination */}
            {/* {!loading && data?.length > 0 && (
                <div className="mt-8 flex items-center justify-between border-t border-white/40 pt-8">
                    <p className="text-xs text-gray-400 font-medium">
                        Showing <span className="text-gray-900">{(currentPage - 1) * itemsPerPage + 1}</span> to{" "}
                        <span className="text-gray-900">{Math.min(currentPage * itemsPerPage, data.length)}</span> of {data.length} results
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/60 border border-gray-100 text-gray-400 hover:text-wellness-accent transition-colors"
                            onClick={() => handlePageChange(currentPage - 1)}
                        >
                            <MdOutlineKeyboardArrowLeft />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => (
                            <button
                                key={i}
                                className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold shadow-md transition-colors ${currentPage === i + 1
                                    ? "bg-[#6e30e8]/10 text-primary border-[#6e30e8] border"
                                    : "bg-white/60 border border-gray-100 text-gray-400 hover:bg-white"
                                    }`}
                                onClick={() => handlePageChange(i + 1)}
                            >
                                {i + 1}
                            </button>
                        ))}
                        <button
                            className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/60 border border-gray-100 text-gray-400 hover:text-wellness-accent transition-colors"
                            onClick={() => handlePageChange(currentPage + 1)}
                        >
                            <MdOutlineKeyboardArrowRight />
                        </button>
                    </div>
                </div>
            )} */}
        </div>
    );
};

export default CustomTable;
