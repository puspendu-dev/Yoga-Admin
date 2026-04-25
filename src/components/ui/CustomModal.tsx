import { type ReactNode, useEffect } from "react";
import { MdClose } from "react-icons/md";

interface CustomModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
    footer?: ReactNode;
    size?: "sm" | "md" | "lg"; // optional sizes
}

const CustomModal: React.FC<CustomModalProps> = ({ isOpen, onClose, title, children, footer, size = "md" }) => {
    // Close modal on escape key
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleEsc);
        return () => document.removeEventListener("keydown", handleEsc);
    }, [onClose]);

    if (!isOpen) return null;

    // Set width based on size
    const widthClass = size === "sm" ? "max-w-sm" : size === "lg" ? "max-w-4xl" : "max-w-xl";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={onClose} // click on backdrop closes
        >
            <div
                className={`bg-white rounded-3xl shadow-lg p-6 w-full ${widthClass} relative`}
                onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside modal
            >
                {/* Header */}
                {title && (
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold">{title}</h2>
                        <button
                            className="text-gray-500 hover:text-gray-700"
                            onClick={onClose}
                        >
                            <MdClose size={24} />
                        </button>
                    </div>
                )}

                {/* Content */}
                <div className="mb-4">{children}</div>

                {/* Footer */}
                {footer && <div className="flex justify-end gap-2">{footer}</div>}
            </div>
        </div>
    );
};

export default CustomModal;
