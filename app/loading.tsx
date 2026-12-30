export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen w-full items-center justify-center bg-[#F4F2EE] px-6 text-[#18181B]"
    >
      <style>{`
        .loader {
          width: 60px;
          aspect-ratio: 4;
          background: radial-gradient(closest-side at calc(100%/6) 50%, #650826 90%, #0000) 0/75% 100%;
          position: relative;
          animation: l15-0 1s infinite linear;
        }
        .loader::before {
          content: "";
          position: absolute;
          background: inherit;
          clip-path: inset(0 0 0 50%);
          inset: 0;
          animation: l15-1 0.5s infinite linear;
        }
        @keyframes l15-0 {
          0%, 49.99% { transform: scale(1); }
          50%, 100%  { transform: scale(-1); }
        }
        @keyframes l15-1 {
          0%       { transform: translateX(-37.5%) rotate(0turn); }
          80%, 100% { transform: translateX(-37.5%) rotate(1turn); }
        }
        @media (prefers-reduced-motion: reduce) {
          .loader,
          .loader::before {
            animation: none;
          }
        }
      `}</style>

      <div className="flex flex-col items-center gap-6">
        <div className="flex h-12 items-center justify-center">
          <div className="loader" aria-hidden="true" />
        </div>
        
      </div>
    </div>
  );
}