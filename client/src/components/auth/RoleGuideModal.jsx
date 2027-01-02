import { AnimatePresence, motion } from 'framer-motion';
import { Info, X } from 'lucide-react';

export default function RoleGuideModal({ show, onClose }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-900/55 px-4 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Select your account role"
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-orange-100 bg-gradient-to-r from-[#fff7ed] to-white px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ff9500] text-white shadow-sm">
                  <Info size={20} />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#1a1a1a]" style={{ fontFamily: 'Sora, sans-serif' }}>
                    Choose the right account
                  </h3>
                  <p className="text-xs text-slate-500">Select the role that matches what you want to do</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close role guide"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-orange-100 hover:text-[#1a1a1a]"
              >
                <X size={17} />
              </button>
            </div>
            <div className="space-y-3 px-6 py-5">
              <div className="flex items-start gap-3 rounded-xl border border-orange-100 bg-[#fffaf3] px-4 py-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ff9500] text-xs font-bold text-white">B</span>
                <p className="text-sm font-medium leading-relaxed text-[#1a1a1a]">Want to rent or buy a car? Select Buyer.</p>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1a1a1a] text-xs font-bold text-white">S</span>
                <p className="text-sm font-medium leading-relaxed text-[#1a1a1a]">Want to sell or list for rent? Select Seller.</p>
              </div>
            </div>
            <div className="flex justify-end border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#ff9500] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#e68600]"
              >
                Got it
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
