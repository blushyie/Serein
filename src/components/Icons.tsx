export function BowMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="reverieBowGrad" x1="0" y1="0" x2="40" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F6A6C1" />
          <stop offset="52%" stopColor="#DDA6D9" />
          <stop offset="100%" stopColor="#E6A69B" />
        </linearGradient>
      </defs>
      {/* Flowing tails */}
      <path
        d="M18.5 16.5C15.5 21 11.5 25 8.5 28C10.5 27.6 12.2 26.8 14.2 25.5C15.4 23.8 17.8 19.8 19.5 17"
        fill="url(#reverieBowGrad)"
        fillOpacity="0.88"
      />
      <path
        d="M21.5 16.5C24.5 21 28.5 25 31.5 28C29.5 27.6 27.8 26.8 25.8 25.5C24.6 23.8 22.2 19.8 20.5 17"
        fill="url(#reverieBowGrad)"
        fillOpacity="0.88"
      />
      {/* Left loop */}
      <path
        d="M18.8 13.8C15.5 8.2 7.5 4.2 4.6 9.6C2.4 13.8 7.5 18.8 18.2 15.6"
        fill="url(#reverieBowGrad)"
        stroke="#C5688B"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Right loop */}
      <path
        d="M21.2 13.8C24.5 8.2 32.5 4.2 35.4 9.6C37.6 13.8 32.5 18.8 21.8 15.6"
        fill="url(#reverieBowGrad)"
        stroke="#C5688B"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Inner loop folds */}
      <path d="M16.5 14C13 11.5 9.2 10.5 7.5 11.6" stroke="#FFFDF9" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.7" />
      <path d="M23.5 14C27 11.5 30.8 10.5 32.5 11.6" stroke="#FFFDF9" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.7" />
      {/* Center pearl knot */}
      <ellipse cx="20" cy="14.5" rx="3.4" ry="3.2" fill="#FFFDF9" stroke="#C5688B" strokeWidth="1.2" />
      <circle cx="19" cy="13.5" r="1" fill="#F8C6D8" opacity="0.8" />
    </svg>
  );
}

export function SparkleStar({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 1.5C12.5 7.2 16.8 11.5 22.5 12C16.8 12.5 12.5 16.8 12 22.5C11.5 16.8 7.2 12.5 1.5 12C7.2 11.5 11.5 7.2 12 1.5Z" />
    </svg>
  );
}
