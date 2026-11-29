interface DecorativeDividerProps {
  className?: string;
}

export function DecorativeDivider({ className = '' }: DecorativeDividerProps) {
  return (
    <div
      className={`flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 240 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-52 text-burgundy/60"
      >
        <line
          x1="8"
          y1="12"
          x2="86"
          y2="12"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <line
          x1="154"
          y1="12"
          x2="232"
          y2="12"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Delicate Regency botanical fleuron */}
        <path
          d="M120 4 C124 8 124 16 120 20 C116 16 116 8 120 4 Z"
          fill="currentColor"
          opacity="0.85"
        />
        <path
          d="M104 12 C108 8 114 9 116 12 C114 15 108 16 104 12 Z"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path
          d="M136 12 C132 8 126 9 124 12 C126 15 132 16 136 12 Z"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <circle cx="94" cy="12" r="2" fill="currentColor" />
        <circle cx="146" cy="12" r="2" fill="currentColor" />
      </svg>
    </div>
  );
}
