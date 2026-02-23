import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
    className?: string;
    onClick?: () => void;
    to?: string;
}

const BackButton: React.FC<BackButtonProps> = ({ className = '', onClick, to }) => {
    const navigate = useNavigate();

    const handleClick = () => {
        if (onClick) {
            onClick();
        } else if (to) {
            navigate(to);
        } else {
            // Check if there's history, otherwise go home
            if (window.history.length > 2) {
                navigate(-1);
            } else {
                navigate('/');
            }
        }
    };

    return (
        <button
            onClick={handleClick}
            className={`w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 backdrop-blur-md text-white flex items-center justify-center shadow-lg hover:bg-white/20 transition-all active:scale-90 ${className}`}
            aria-label="Go back"
        >
            <ArrowLeft size={24} />
        </button>
    );
};

export default BackButton;
