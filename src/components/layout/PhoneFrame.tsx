import { type ReactNode } from 'react';

interface PhoneFrameProps {
  children: ReactNode;
}

export default function PhoneFrame({ children }: PhoneFrameProps) {
  return (
    <div className="
      relative w-full h-dvh overflow-hidden bg-white
      sm:max-w-[430px] sm:max-h-[932px]
      sm:rounded-[40px] sm:phone-shadow
    ">
      {/* Status bar — always visible */}
      <div className="absolute top-0 left-0 right-0 z-50 h-11 bg-white flex items-center justify-between px-6 pt-2">
        <span className="text-surface-900 text-xs font-semibold">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded-full border border-surface-200 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-surface-900" />
          </div>
          <div className="text-surface-900 text-xs">●●●●○</div>
        </div>
      </div>

      {/* Dynamic Island — visible on all screens */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 w-[120px] h-[30px] bg-black rounded-full" />

      {/* Content area */}
      <div className="w-full h-full overflow-hidden">
        {children}
      </div>

      {/* Home indicator — always visible */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-50 w-[134px] h-[5px] bg-surface-200 rounded-full" />
    </div>
  );
}
