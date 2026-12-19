import React, { useState } from 'react';
import { ShieldCheck, Check, RotateCw } from 'lucide-react';

interface ReCaptchaWidgetProps {
  isVerified: boolean;
  onVerify: (verified: boolean) => void;
  disabled?: boolean;
}

export const ReCaptchaWidget: React.FC<ReCaptchaWidgetProps> = ({
  isVerified,
  onVerify,
  disabled = false,
}) => {
  const [isVerifying, setIsVerifying] = useState(false);

  const handleClick = () => {
    if (disabled || isVerified || isVerifying) return;

    setIsVerifying(true);
    // Simulate reCAPTCHA Enterprise risk analysis verification
    setTimeout(() => {
      setIsVerifying(false);
      onVerify(true);
    }, 600);
  };

  return (
    <div
      onClick={handleClick}
      className={`p-3 bg-stone-50 border rounded-xl flex items-center justify-between transition cursor-pointer select-none ${
        isVerified
          ? 'border-emerald-300 bg-emerald-50/40'
          : disabled
          ? 'border-stone-200 opacity-60 cursor-not-allowed'
          : 'border-stone-300 hover:border-stone-400 hover:bg-stone-100/70 shadow-2xs'
      }`}
      role="checkbox"
      aria-checked={isVerified}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <div className="flex items-center gap-3">
        {/* Checkbox Box */}
        <div
          className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${
            isVerified
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
              : isVerifying
              ? 'bg-white border-amber-500'
              : 'bg-white border-stone-400'
          }`}
        >
          {isVerified ? (
            <Check className="w-4 h-4 stroke-[3]" />
          ) : isVerifying ? (
            <RotateCw className="w-3.5 h-3.5 text-amber-600 animate-spin" />
          ) : null}
        </div>

        <span className="text-xs font-semibold text-stone-800">
          {isVerified ? 'reCAPTCHA Verified' : isVerifying ? 'Verifying human...' : "I'm not a robot"}
        </span>
      </div>

      {/* Official-style Google reCAPTCHA branding */}
      <div className="flex flex-col items-center pl-3 border-l border-stone-200">
        <div className="w-7 h-7 flex items-center justify-center">
          <svg className="w-6 h-6" viewBox="0 0 48 48" fill="none">
            <path
              d="M24 4C12.95 4 4 12.95 4 24C4 35.05 12.95 44 24 44C35.05 44 44 35.05 44 24C44 12.95 35.05 4 24 4Z"
              fill="#1A73E8"
              fillOpacity="0.1"
            />
            <path
              d="M38.8 24C38.8 15.83 32.17 9.2 24 9.2V13.8C29.63 13.8 34.2 18.37 34.2 24C34.2 29.63 29.63 34.2 24 34.2V38.8C32.17 38.8 38.8 32.17 38.8 24Z"
              fill="#4285F4"
            />
            <path
              d="M24 38.8C15.83 38.8 9.2 32.17 9.2 24C9.2 15.83 15.83 9.2 24 9.2V4.6C13.29 4.6 4.6 13.29 4.6 24C4.6 34.71 13.29 43.4 24 43.4V38.8Z"
              fill="#34A853"
            />
            <path
              d="M24 13.8C18.37 13.8 13.8 18.37 13.8 24H9.2C9.2 15.83 15.83 9.2 24 9.2V13.8Z"
              fill="#FBBC05"
            />
          </svg>
        </div>
        <span className="text-[8px] font-black uppercase tracking-wider text-stone-500 mt-0.5">
          reCAPTCHA
        </span>
        <span className="text-[7px] text-stone-400">Privacy - Terms</span>
      </div>
    </div>
  );
};
