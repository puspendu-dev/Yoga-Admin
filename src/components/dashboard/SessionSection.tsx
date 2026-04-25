import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import CustomTable from "../ui/CustomTable";
import { FiSearch, FiRefreshCw } from "react-icons/fi";

import axiosInstance from "../../utils/axios";

import { RiInfraredThermometerFill } from "react-icons/ri";
import { BsFillWebcamFill } from "react-icons/bs";
import moment from "moment";
import CustomModal from "../ui/CustomModal";

const BASE_URL = "http://localhost:8000";

type ProcessingStatus = "awaiting" | "started" | "completed" | "failed" | null;

const SessionProgressBar = ({
    visual_status,
    thermal_status,
    radar_status,
    onRefresh,
}: {
    visual_status: ProcessingStatus;
    thermal_status: ProcessingStatus;
    radar_status: ProcessingStatus;
    onRefresh?: () => void;
}) => {
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = async () => {
        if (refreshing || !onRefresh) return;
        setRefreshing(true);
        try {
            await onRefresh();
        } finally {
            setRefreshing(false);
        }
    };
    const [showTooltip, setShowTooltip] = useState(false);
    const barRef = useRef<HTMLDivElement>(null);
    const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number; placeBelow: boolean }>({ top: 0, left: 0, placeBelow: false });

    useEffect(() => {
        if (showTooltip && barRef.current) {
            const rect = barRef.current.getBoundingClientRect();
            const tooltipHeight = 140; // approximate tooltip height
            const placeBelow = rect.top < tooltipHeight + 16;
            setTooltipPos({
                top: placeBelow ? rect.bottom + 8 : rect.top - tooltipHeight - 8,
                left: rect.left + rect.width / 2,
                placeBelow,
            });
        }
    }, [showTooltip]);

    const getOverallProgress = () => {
        // If any value is null
        if (visual_status === null || thermal_status === null || radar_status === null) {
            return { percent: 100, color: "bg-gray-400", text: "N/A", textColor: "text-white" };
        }
        // If any one is failed
        if (visual_status === "failed" || thermal_status === "failed" || radar_status === "failed") {
            return { percent: 100, color: "bg-red-500", text: "Failed", textColor: "text-white" };
        }
        // All 3 completed
        if (visual_status === "completed" && thermal_status === "completed" && radar_status === "completed") {
            return { percent: 100, color: "bg-green-500", text: "100% Completed", textColor: "text-white" };
        }
        // thermal completed, visual awaiting/started, radar awaiting → 25% orange
        if (
            thermal_status === "completed" &&
            ["awaiting", "started"].includes(visual_status) &&
            radar_status === "awaiting"
        ) {
            return { percent: 25, color: "bg-orange-400", text: "25%", textColor: "text-white" };
        }
        // thermal & visual completed, radar awaiting/started → 75% yellow
        if (
            thermal_status === "completed" &&
            visual_status === "completed" &&
            ["awaiting", "started"].includes(radar_status)
        ) {
            return { percent: 75, color: "bg-yellow-400", text: "75%", textColor: "text-gray-800" };
        }
        // Fallback: weighted calculation
        const w: Record<string, number> = { awaiting: 0, started: 1, completed: 2 };
        const total = (w[thermal_status] ?? 0) + (w[visual_status] ?? 0) + (w[radar_status] ?? 0);
        const pct = Math.round((total / 6) * 100);
        return { percent: pct || 5, color: "bg-orange-400", text: `${pct}%`, textColor: "text-white" };
    };

    const getStatusColor = (status: ProcessingStatus) => {
        switch (status) {
            case "failed": return "bg-red-500";
            case "awaiting": return "bg-gray-400";
            case "started": return "bg-orange-400";
            case "completed": return "bg-green-500";
            default: return "bg-gray-400";
        }
    };

    const getStatusPercent = (status: ProcessingStatus) => {
        switch (status) {
            case "awaiting": return 15;
            case "started": return 50;
            case "completed": return 100;
            case "failed": return 100;
            default: return 100;
        }
    };

    const overall = getOverallProgress();

    return (
        <div className="flex items-center gap-2">
            <div
                ref={barRef}
                className="relative"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
            >
                {/* Main progress bar */}
                <div className="w-36 bg-gray-200 rounded-full h-5 overflow-hidden cursor-pointer">
                    <div
                        className={`h-full rounded-full ${overall.color} flex items-center justify-center transition-all duration-300`}
                        style={{ width: `${overall.percent}%`, minWidth: overall.text ? "fit-content" : undefined }}
                    >
                        <span className={`text-[9px] font-bold ${overall.textColor} whitespace-nowrap px-1`}>
                            {overall.text}
                        </span>
                    </div>
                </div>

                {/* Tooltip rendered via portal to avoid overflow clipping */}
                {showTooltip && createPortal(
                    <div
                        className="fixed z-[9999] bg-white border border-gray-200 shadow-xl rounded-xl p-3 w-56"
                        style={{
                            top: tooltipPos.top,
                            left: tooltipPos.left,
                            transform: "translateX(-50%)",
                        }}
                        onMouseEnter={() => setShowTooltip(true)}
                        onMouseLeave={() => setShowTooltip(false)}
                    >
                        {/* Arrow */}
                        <div
                            className={`absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white border-gray-200 rotate-45 ${tooltipPos.placeBelow
                                ? "-top-[5px] border-l border-t"
                                : "top-full -mt-[5px] border-b border-r"
                                }`}
                        />
                        {[
                            { label: "Thermal", status: thermal_status },
                            { label: "Visual", status: visual_status },
                            { label: "Radar", status: radar_status },
                        ].map(({ label, status }) => (
                            <div key={label} className="mb-2.5 last:mb-0">
                                <div className="flex justify-between text-[10px] font-semibold mb-1">
                                    <span className="text-gray-700">{label}</span>
                                    <span className={`capitalize ${status === "completed" ? "text-green-600" :
                                        status === "failed" ? "text-red-500" :
                                            status === "started" ? "text-orange-500" :
                                                "text-gray-400"
                                        }`}>
                                        {status || "N/A"}
                                    </span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                                    <div
                                        className={`h-full rounded-full ${getStatusColor(status)} transition-all duration-300`}
                                        style={{ width: `${getStatusPercent(status)}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>,
                    document.body
                )}
            </div>
            {/* Refresh icon */}
            <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="p-1.5 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-purple-600 disabled:opacity-50"
                title="Refresh status"
            >
                <FiRefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
            </button>
        </div>
    );
};

const SessionSection = () => {
    const [search, setSearch] = useState("");
    const [openVideoPlayerModal, setOpenVideoPlayerModal] = useState<string | null>(null);
    const [sessions, setSessions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [paginationInfo, setPaginationInfo] = useState<any>(null);
    const [sessionCache, setSessionCache] = useState<{ [key: number]: any[] }>({});
    const [analyzeLoadingBySession, setAnalyzeLoadingBySession] = useState<Record<string, boolean>>({});
    const [reportLoadingBySession, setReportLoadingBySession] = useState<Record<string, boolean>>({});

    const handleStartAnalysis = async (sessionId: string) => {
        if (!sessionId || analyzeLoadingBySession[sessionId]) return;

        setAnalyzeLoadingBySession((prev) => ({ ...prev, [sessionId]: true }));
        try {
            await axiosInstance.get(`/analysis/start/${sessionId}`);
            await refreshSessionStatus(sessionId);
        } catch (error) {
            console.error("Error starting analysis:", error);
        } finally {
            setAnalyzeLoadingBySession((prev) => ({ ...prev, [sessionId]: false }));
        }
    };

    const handleGenerateReport = async (sessionId: string) => {
        if (!sessionId || reportLoadingBySession[sessionId]) return;

        const reportTab = window.open("", "_blank");
        if (reportTab) {
            reportTab.document.title = "Generating report...";
            reportTab.document.body.innerHTML = "<p style='font-family: sans-serif; padding: 16px;'>Preparing PDF report...</p>";
        }

        setReportLoadingBySession((prev) => ({ ...prev, [sessionId]: true }));

        try {
            const response = await axiosInstance.get(`/analysis/generate-report/${sessionId}`, {
                responseType: "blob",
            });

            const contentType = response.headers?.["content-type"] || "application/pdf";
            const blob = new Blob([response.data], { type: contentType });
            const blobUrl = URL.createObjectURL(blob);

            if (reportTab) {
                reportTab.location.href = blobUrl;
            } else {
                window.open(blobUrl, "_blank", "noopener,noreferrer");
            }

            // Give the browser a bit of time to consume the object URL before releasing it.
            window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
        } catch (error) {
            if (reportTab && !reportTab.closed) {
                reportTab.document.body.innerHTML = "<p style='font-family: sans-serif; color: #b91c1c; padding: 16px;'>Failed to generate report. Please try again.</p>";
            }
            console.error("Error generating report:", error);
        } finally {
            setReportLoadingBySession((prev) => ({ ...prev, [sessionId]: false }));
        }
    };

    const refreshSessionStatus = async (sessionId: string) => {
        try {
            const response = await axiosInstance.get(`/analysis/status/${sessionId}`);
            if (response.status === 200) {
                const { session_id, status } = response.data;
                // Update sessions in current state
                setSessions(prev => prev.map(item => {
                    if (item.session.id === session_id) {
                        return {
                            ...item,
                            session: {
                                ...item.session,
                                thermal_status: status.thermal_status,
                                visual_status: status.visual_status,
                                radar_status: status.radar_status,
                            },
                        };
                    }
                    return item;
                }));
                // Also update the cache for the current page
                setSessionCache(prev => {
                    const cached = prev[currentPage];
                    if (!cached) return prev;
                    return {
                        ...prev,
                        [currentPage]: cached.map(item => {
                            if (item.session.id === session_id) {
                                return {
                                    ...item,
                                    session: {
                                        ...item.session,
                                        thermal_status: status.thermal_status,
                                        visual_status: status.visual_status,
                                        radar_status: status.radar_status,
                                    },
                                };
                            }
                            return item;
                        }),
                    };
                });
            }
        } catch (error) {
            console.error("Error refreshing session status:", error);
        }
    };

    const fetchSessions = async (page: number, forceRefresh = false) => {
        // Check if page is already cached
        if (!forceRefresh && sessionCache[page]) {
            setSessions(sessionCache[page]);
            setCurrentPage(page);
            return;
        }

        try {
            setLoading(true);
            const response = await axiosInstance.get(`/admin/all-sessions?page=${page}`);
            if (response.status === 200) {
                const fetchedSessions = response.data?.sessions || [];
                const pagination = response.data?.pagination;

                // Update sessions and cache
                setSessions(fetchedSessions);
                setSessionCache(prev => ({ ...prev, [page]: fetchedSessions }));
                setPaginationInfo(pagination);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching sessions:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchSessions(1);
    }, [])

    const handleRefreshSessions = async () => {
        await fetchSessions(currentPage, true);
    };

    function calculateDuration(start_time: any, end_time: any) {
        const start: any = new Date(start_time);
        const end: any = new Date(end_time);

        // Difference in milliseconds
        const diffMs = end - start;

        if (diffMs < 0) return "Invalid time range";

        const totalSeconds = Math.floor(diffMs / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        return `${minutes} : ${seconds}`;
    }

    const formatVideoPath = (path: string) => {
        console.log("Original Path:", path);
        // Normalize slashes (handles both \ and /)
        const normalizedPath = path.replace(/\\/g, "/");

        // Split into parts
        const parts = normalizedPath.split("/");

        // Extract values
        const type = parts[1];
        const fileName = parts[2];
        console.log(type, fileName)

        // return ["visual", "a1-2b_video.mp4"];
        return [type, fileName];
    }


    function transformDataForTable(data: any) {
        return data.map((item: any) => {
            // Extract visual and thermal video URLs (if present)
            // const visualVideo = item.raw_videos.find(
            //     (v: any) => v.type === "visual" && v.video_url.toLowerCase().endsWith(".mp4")
            // )?.video_url || "";

            // const thermalVideo = item.raw_videos.find(
            //     (v: any) => v.type === "thermal" && v.video_url.toLowerCase().endsWith(".mp4")
            // )?.video_url || "";

            return {
                date: item.session.start_time,
                session_id: item.session.id,
                name: item.user.name,
                email: item.user.email,
                profile_picture: item.user.profile_picture
                ? `${BASE_URL}${item.user.profile_picture}`
                : "https://img.freepik.com/free-vector/blue-circle-with-white-user_78370-4707.jpg",
                start_time: item.session.start_time,
                end_time: item.session.end_time,
                report_url: "", // you can fill this if you have report URLs
                // visual_video_url: visualVideo,
                // thermal_video_url: thermalVideo,
                visual_status: item.session.visual_status ?? null,
                thermal_status: item.session.thermal_status ?? null,
                radar_status: item.session.radar_status ?? null,
            };
        });
    }

    const transformedSessions = transformDataForTable(sessions || []);
    const filteredSessions = transformedSessions.filter((session: any) =>
        session.name.toLowerCase().includes(search.toLowerCase())
    );


    const columns = [
        {
            header: "Date",
            accessor: "date",
            render: (row: any) => (
                <div className="text-sm font-medium text-gray-900">
                    {moment(row.date).format("MMM D, YYYY")}
                </div>

            ),
            headerClassName: "w-36",
            cellClassName: "w-36",
        },
        // { header: "Session Id", accessor: "session_id" },
        {
            header: "User",
            accessor: "user",
            render: (row: any) => (
                <div className="flex items-center gap-2">
                    <img
                        src={row.profile_picture}
                        alt={row.name}
                        className="w-12 h-12 rounded-2xl object-cover shadow-sm ring-2 ring-white"
                    />
                    <div className="flex flex-col gap-0.5">
                        <p className="text-sm font-medium">{row.name}</p>
                        <p className="text-xs text-gray-500">{row.email}</p>
                    </div>
                </div>
            ),
            headerClassName: "min-w-[240px]",
            cellClassName: "min-w-[240px]",
        },
        {
            header: "Duration",
            accessor: "duration",
            render: (row: any) => calculateDuration(row.start_time, row.end_time),
            headerClassName: "w-32 whitespace-nowrap",
            cellClassName: "w-32 whitespace-nowrap",
        },
        {
            header: "Processing Status",
            accessor: "processing_status",
            render: (row: any) => (
                <div className="flex items-center justify-center">
                    <SessionProgressBar
                        visual_status={row.visual_status}
                        thermal_status={row.thermal_status}
                        radar_status={row.radar_status}
                        onRefresh={() => refreshSessionStatus(row.session_id)}
                    />
                </div>
            ),
            headerClassName: "min-w-[220px] text-center",
            cellClassName: "min-w-[220px] text-center",
        },
        {
            header: "Actions",
            accessor: "id",
            render: (row: any) => {
                const allCompleted = row.visual_status === "completed" && row.thermal_status === "completed" && row.radar_status === "completed";
                const isStatusNA = row.visual_status === null || row.thermal_status === null || row.radar_status === null;
                const isStatusFailed = row.visual_status === "failed" || row.thermal_status === "failed" || row.radar_status === "failed";
                const isAnalyzing = !!analyzeLoadingBySession[row.session_id];
                const isGeneratingReport = !!reportLoadingBySession[row.session_id];

                const isAnalyzeEnabled = (isStatusNA || isStatusFailed) && !isAnalyzing;
                const isReportEnabled = allCompleted && !isGeneratingReport;

                return (
                    <div className="flex justify-center gap-3">
                        <button
                            onClick={() => handleStartAnalysis(row.session_id)}
                            disabled={!isAnalyzeEnabled}
                            className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all shadow-sm ${isAnalyzeEnabled
                                ? "bg-blue-100 text-blue-600 hover:bg-blue-700 hover:text-white cursor-pointer"
                                : "bg-gray-100 text-gray-400 cursor-not-allowed opacity-60"
                                }`}
                        >
                            {isAnalyzing ? "Analyzing..." : "Analyze"}
                        </button>
                        <button
                            onClick={() => handleGenerateReport(row.session_id)}
                            disabled={!isReportEnabled}
                            className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all shadow-sm ${isReportEnabled
                                ? "bg-purple-100 text-purple-600 hover:bg-purple-700 hover:text-white cursor-pointer"
                                : "bg-gray-100 text-gray-400 cursor-not-allowed opacity-60"
                                }`}
                        >
                            {isGeneratingReport ? "Generating..." : "Report"}
                        </button>
                        {/* <button
                        onClick={() => setOpenVideoPlayerModal(row?.thermal_video_url)}
                        className="px-4 py-2 bg-green-100 text-green-600 hover:bg-green-700 hover:text-white  text-[10px] font-bold uppercase tracking-wider transition-all shadow-sm rounded-full"

                    >
                        <RiInfraredThermometerFill size={17} />
                    </button>
                    <button
                        onClick={() => setOpenVideoPlayerModal(row?.visual_video_url)}
                        className="px-4 py-2 bg-orange-100 text-orange-600 hover:bg-orange-700 hover:text-white  text-[10px] font-bold uppercase tracking-wider transition-all shadow-sm rounded-full"

                    >
                        <BsFillWebcamFill size={17} />

                    </button> */}

                    </div>
                );
            },
            headerClassName: "min-w-[220px] text-center",
            cellClassName: "min-w-[220px] text-center",
        },

    ]




    return (
        <section className="flex h-full min-h-full flex-col overflow-hidden">
            <div className="sticky top-0 z-10 flex flex-col justify-between gap-4 border-b border-black/5 bg-white/75 px-8 pb-6 pt-8 backdrop-blur-sm md:flex-row md:items-center">
                <div>
                    <h2 className="text-3xl mb-2 font-bold text-[#1a1a1a]">Session Directory</h2>
                    <p className="text-sm text-gray-500">Overview of all Sessions</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative min-w-[300px]">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                        <input
                            type="text"
                            placeholder="Search by user name..."
                            className="w-full pl-10 pr-4 py-2.5 bg-white/60 border rounded-2xl text-sm  placeholder:text-gray-400"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={handleRefreshSessions}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-2xl border border-[#6e30e8] bg-[#6e30e8]/10 px-4 py-2.5 text-sm text-[#6e30e8] transition-colors hover:bg-[#6e30e8]/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <FiRefreshCw className={loading ? "animate-spin" : ""} />
                        Refresh
                    </button>
                </div>
            </div>
            <div className="flex flex-1 min-h-0 flex-col px-8 pb-8 pt-6">
                <div className="min-h-0 flex-1">
                    <CustomTable columns={columns} data={filteredSessions} itemsPerPage={paginationInfo?.page_size || 15} loading={loading} />
                </div>

                {paginationInfo && (
                    <div className="mt-6 flex items-center justify-between px-4">
                        <div className="text-sm text-gray-600">
                            Showing page {paginationInfo.current_page} of {paginationInfo.total_pages}
                            <span className="ml-2">({paginationInfo.total_sessions} total sessions)</span>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => fetchSessions(currentPage - 1)}
                                disabled={!paginationInfo.has_previous || loading}
                                className={`px-4 py-2 rounded-lg font-medium transition-all ${paginationInfo.has_previous && !loading
                                    ? 'bg-purple-600 text-white hover:bg-purple-700'
                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                    }`}
                            >
                                Previous
                            </button>

                            <div className="flex gap-1">
                                {Array.from({ length: paginationInfo.total_pages }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => fetchSessions(page)}
                                        disabled={loading}
                                        className={`px-3 py-2 rounded-lg font-medium transition-all ${page === currentPage
                                            ? 'bg-purple-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            } ${loading ? 'cursor-not-allowed opacity-50' : ''}`}
                                    >
                                        {page}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={() => fetchSessions(currentPage + 1)}
                                disabled={!paginationInfo.has_next || loading}
                                className={`px-4 py-2 rounded-lg font-medium transition-all ${paginationInfo.has_next && !loading
                                    ? 'bg-purple-600 text-white hover:bg-purple-700'
                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                    }`}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <CustomModal
                isOpen={openVideoPlayerModal !== null}
                onClose={() => setOpenVideoPlayerModal(null)}
                title="Video Player"
                size="lg"
                footer={
                    <>
                        <button
                            className="px-4 py-2 rounded-lg bg-gray-200"
                            onClick={() => setOpenVideoPlayerModal(null)}
                        >
                            Cancel
                        </button>

                    </>
                }
            >
                <div

                    className=" max-w-full mx-auto space-y-6"
                >
                    {/* <video
                        width="800"
                        className="w-full max-w-full"
                        controls
                        src={`http://localhost:8000/video/${formatVideoPath(openVideoPlayerModal || "")[0]}?file=${formatVideoPath(openVideoPlayerModal || "")[1]}`}
                    /> */}

                    {/* <video width="800" controls muted={true} className="w-full max-w-full">
                        <source src={`http://localhost:8000/video/visual?name=a1-2b_video.mp4`} type="video/mp4" />
                    </video> */}
                    <video width="800" controls muted={true} className="w-full max-w-full">
                        <source src={`http://localhost:8000/video/${formatVideoPath(openVideoPlayerModal || "")[0]}?name=${formatVideoPath(openVideoPlayerModal || "")[1]}`} type="video/mp4" />
                    </video>

                </div>
            </CustomModal>

        </section>
    );
};

export default SessionSection;



