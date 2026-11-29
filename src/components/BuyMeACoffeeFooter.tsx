export function BuyMeACoffeeFooter() {
  return (
    <footer className="mt-auto border-t border-oak/70 bg-linen/70 px-4 py-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-2 text-center">
        <a
          href="https://www.buymeacoffee.com/markitect"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Buy me a coffee on BuyMeACoffee"
          className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl border-2 border-[#000000] bg-[#FFDD00] px-5 py-2.5 text-[#000000] shadow-xs transition hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]"
        >
          {/* Official-style Buy Me a Coffee cup icon (white cup with black outline) */}
          <svg
            viewBox="0 0 28 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-5 shrink-0"
            aria-hidden="true"
          >
            {/* Gentle steam wisps */}
            <path
              d="M10 6 C9 3.5 11.5 2.5 10.5 0.5"
              stroke="#000000"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M15 5.5 C14 3 16.5 2 15.5 0.5"
              stroke="#000000"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Lid */}
            <rect
              x="3"
              y="9"
              width="22"
              height="4.5"
              rx="2"
              fill="#FFFFFF"
              stroke="#000000"
              strokeWidth="2"
            />
            {/* Cup body */}
            <path
              d="M5.5 13.5 H22.5 L20.2 32 C20 33.4 18.8 34.5 17.4 34.5 H10.6 C9.2 34.5 8 33.4 7.8 32 L5.5 13.5 Z"
              fill="#FFFFFF"
              stroke="#000000"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Warm amber coffee sleeve band */}
            <path
              d="M6.6 20 H21.4 L20.6 26.5 H7.4 L6.6 20 Z"
              fill="#FFDD00"
              stroke="#000000"
              strokeWidth="1.6"
            />
          </svg>
          <span className="font-serif text-lg font-bold tracking-tight">
            Buy me a coffee
          </span>
        </a>
      </div>
    </footer>
  );
}
