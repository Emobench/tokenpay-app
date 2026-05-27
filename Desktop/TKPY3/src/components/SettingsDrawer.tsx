import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { VendorSettingsTab } from '../screens/VendorSettingsTab';
import { 
  X, User, HelpCircle, Star, Shield, Info, LogOut, Settings, 
  MessageSquare, AlertTriangle, Send, Phone, Mail, Check, ExternalLink
} from 'lucide-react';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

type ModalType = 
  | 'help-faq' 
  | 'report-issue' 
  | 'rate-app' 
  | 'contact-support' 
  | 'terms' 
  | 'privacy' 
  | 'about' 
  | 'logout-confirm' 
  | null;

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({ isOpen, onClose }) => {
  const { logout, user, isDarkMode } = useAuth();
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  // Report an Issue form states
  const [issueTitle, setIssueTitle] = useState('');
  const [issueDesc, setIssueDesc] = useState('');
  const [issuePriority, setIssuePriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [issueSubmitted, setIssueSubmitted] = useState(false);

  // Rate the App states
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  // Prevent parent scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle support ticket submission
  const handleSubmitIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueTitle.trim() || !issueDesc.trim()) return;
    setIssueSubmitted(true);
    setTimeout(() => {
      setIssueSubmitted(false);
      setIssueTitle('');
      setIssueDesc('');
      setIssuePriority('Medium');
      setActiveModal(null);
    }, 2500);
  };

  // Handle App Rating representation
  const handleSubmitRating = () => {
    if (rating === 0) return;
    setRatingSubmitted(true);
    setTimeout(() => {
      setRatingSubmitted(false);
      setRating(0);
      setHoverRating(0);
      setActiveModal(null);
    }, 2200);
  };

  // Setup prompt variables exactly as requested
  const username = 'EMANUELMWANSA72';
  const email = 'emanuelmwansa72@gmail.com';
  const userBadge = 'CUSTOMER SALE';

  return (
    <div className="absolute inset-0 z-50 flex justify-end select-none font-sans text-xs w-[100vw] max-w-[100vw] overflow-x-hidden">
      
      {/* Dimmed backdrop overlay - click outside panel closes it */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-xs transition-opacity duration-300"
      ></div>

      {/* Settings slide-out panel - Responsive full width on mobile, 350px on desktop */}
      <div 
        className={`relative w-[100vw] max-w-full sm:w-[350px] h-full border-l flex flex-col shadow-2xl animate-slideLeft overflow-x-hidden transition-colors duration-200 z-10 ${
          isDarkMode 
            ? 'bg-zinc-950 border-zinc-900 text-zinc-300 shadow-[0_0_30px_rgba(0,0,0,0.5)]' 
            : 'bg-white border-zinc-250 text-zinc-800 shadow-[0_0_30px_rgba(0,0,0,0.12)]'
        }`}
      >
        {user?.role === 'vendor' ? (
          <div className="flex flex-col h-full overflow-hidden">
            {/* Header Console Info - Center-Aligned */}
            <div className={`relative flex items-center justify-center px-12 pt-5 pb-4 border-b shrink-0 transition-colors duration-200 ${
              isDarkMode 
                ? 'bg-zinc-900/50 border-zinc-900' 
                : 'bg-zinc-50 border-zinc-250'
            }`}>
              <div className="flex items-center gap-1.5 justify-center">
                <Settings className="w-4 h-4 text-[#10b981] animate-spin-slow shrink-0" />
                <h2 className={`text-[10px] font-mono tracking-widest font-black uppercase text-center break-words ${
                  isDarkMode ? 'text-[#10b981]' : 'text-zinc-800'
                }`}>
                  VENDOR CONSOLE
                </h2>
              </div>
              <button
                onClick={onClose}
                className={`absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg border text-xs font-bold transition-all hover:scale-105 active:scale-95 duration-200 cursor-pointer flex items-center justify-center ${
                  isDarkMode 
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700' 
                    : 'bg-zinc-100 border-zinc-200 text-zinc-500 hover:text-zinc-800 hover:border-zinc-300'
                }`}
                title="Close Vendor Panel"
              >
                ✕
              </button>
            </div>

            {/* Vendor Specific Scrollable Settings */}
            <div className={`flex-1 overflow-y-auto min-h-0 transition-colors duration-200 ${
              isDarkMode ? 'bg-zinc-950' : 'bg-white'
            }`}>
              <VendorSettingsTab onClose={onClose} />
            </div>
          </div>
        ) : (
          <>
            {/* Header Console Info - Center-Aligned */}
            <div className={`relative flex items-center justify-center px-12 pt-5 pb-4 border-b shrink-0 transition-colors duration-200 ${
              isDarkMode 
                ? 'bg-zinc-900/50 border-zinc-900' 
                : 'bg-zinc-50 border-zinc-250'
            }`}>
              <div className="flex items-center gap-1.5 justify-center">
                <Settings className="w-4 h-4 text-[#10b981] animate-spin-slow shrink-0" />
                <h2 className={`text-[10px] font-mono tracking-widest font-black uppercase text-center break-words ${
                  isDarkMode ? 'text-[#10b981]' : 'text-zinc-800'
                }`}>
                  CONSOLE CONFIG
                </h2>
              </div>
              <button
                onClick={onClose}
                className={`absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg border text-xs font-bold transition-all hover:scale-105 active:scale-95 duration-200 cursor-pointer flex items-center justify-center ${
                  isDarkMode 
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700' 
                    : 'bg-zinc-100 border-zinc-200 text-zinc-500 hover:text-zinc-800 hover:border-zinc-300'
                }`}
                title="Close Console Panel"
              >
                ✕
              </button>
            </div>

            {/* Drawer contents with identical styling to CustomerSettingsScreen form */}
            <div className={`flex-1 overflow-y-auto px-4 py-4 space-y-4 transition-colors duration-200 ${
              isDarkMode ? 'bg-zinc-950' : 'bg-white'
            }`}>
              
              {/* 1. PROFILE SECTION (Display Only) */}
              <div className="space-y-2">
                <span className={`text-xs font-extrabold uppercase tracking-widest text-[9.5px] px-1 block text-center w-full ${
                  isDarkMode ? 'text-zinc-500' : 'text-zinc-400'
                }`}>
                  Active Session
                </span>
                <div className={`border rounded-xl p-3.5 flex items-center gap-3 relative overflow-hidden transition-colors duration-200 ${
                  isDarkMode 
                    ? 'bg-zinc-900 border-zinc-800' 
                    : 'bg-zinc-50 border-zinc-150'
                }`}>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                    isDarkMode 
                      ? 'border border-[#10b981] bg-[#10b981]/10 text-[#10b981]' 
                      : 'border border-emerald-300 bg-emerald-50 text-emerald-600'
                  }`}>
                    <User className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className={`text-xs font-bold truncate leading-none ${
                      isDarkMode ? 'text-white' : 'text-zinc-900'
                    }`}>
                      {user?.name || username}
                    </h3>
                    <p className={`text-[10px] font-mono truncate mt-1 ${
                      isDarkMode ? 'text-zinc-450' : 'text-zinc-505'
                    }`}>
                      {user?.email || email}
                    </p>
                    <div className={`inline-block mt-2 text-[8.5px] font-bold px-2 py-0.5 rounded uppercase tracking-widest ${
                      isDarkMode 
                        ? 'bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/25' 
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}>
                      {userBadge}
                    </div>
                  </div>
                </div>
              </div>

              {/* Divider matching Personal Details page transitions */}
              <div className={`border-t my-3 ${isDarkMode ? 'border-zinc-900' : 'border-zinc-200'}`} />

              {/* 5. SUPPORT SECTION */}
              <div className="space-y-2">
                <span className={`text-xs font-extrabold uppercase tracking-widest text-[9.5px] px-1 block text-center w-full ${
                  isDarkMode ? 'text-zinc-500' : 'text-zinc-400'
                }`}>
                  Support Core
                </span>
                <div className={`border rounded-xl overflow-hidden divide-y backdrop-blur-xs transition-colors duration-200 ${
                  isDarkMode 
                    ? 'bg-zinc-900 border-zinc-800 divide-zinc-850/50' 
                    : 'bg-zinc-50 border-zinc-150 divide-zinc-200/60'
                }`}>
                  {/* Help Center Navigation option */}
                  <button
                    onClick={() => setActiveModal('help-faq')}
                    className={`w-full flex items-center justify-between p-3.5 text-xs font-bold transition-all duration-205 cursor-pointer ${
                      isDarkMode ? 'text-zinc-300 hover:bg-zinc-900/40' : 'text-zinc-700 hover:bg-zinc-100/40'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-[#10b981]" />
                      <span>Help Center</span>
                    </span>
                    <span className="text-zinc-400">→</span>
                  </button>

                  {/* Report an Issue Navigation Option */}
                  <button
                    onClick={() => setActiveModal('report-issue')}
                    className={`w-full flex items-center justify-between p-3.5 text-xs font-bold transition-all duration-205 cursor-pointer ${
                      isDarkMode ? 'text-zinc-300 hover:bg-zinc-900/40' : 'text-zinc-700 hover:bg-zinc-100/40'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#10b981]" />
                      <span>Report an Issue</span>
                    </span>
                    <span className="text-zinc-400">→</span>
                  </button>

                  {/* Rate the App Navigation Option */}
                  <button
                    onClick={() => setActiveModal('rate-app')}
                    className={`w-full flex items-center justify-between p-3.5 text-xs font-bold transition-all duration-205 cursor-pointer ${
                      isDarkMode ? 'text-zinc-300 hover:bg-zinc-900/40' : 'text-zinc-700 hover:bg-zinc-100/40'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-[#10b981]" />
                      <span>Rate the App</span>
                    </span>
                    <span className="text-zinc-400">→</span>
                  </button>

                  {/* Contact Support Navigation Option */}
                  <button
                    onClick={() => setActiveModal('contact-support')}
                    className={`w-full flex items-center justify-between p-3.5 text-xs font-bold transition-all duration-205 cursor-pointer ${
                      isDarkMode ? 'text-zinc-300 hover:bg-zinc-900/40' : 'text-zinc-700 hover:bg-zinc-100/40'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-[#10b981]" />
                      <span>Contact Support</span>
                    </span>
                    <span className="text-zinc-400">→</span>
                  </button>

                  {/* FAQ Navigation Option */}
                  <button
                    onClick={() => setActiveModal('help-faq')}
                    className={`w-full flex items-center justify-between p-3.5 text-xs font-bold transition-all duration-205 cursor-pointer ${
                      isDarkMode ? 'text-zinc-300 hover:bg-zinc-900/40' : 'text-zinc-700 hover:bg-zinc-100/40'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Info className="w-4 h-4 text-[#10b981]" />
                      <span>Frequently Asked Questions</span>
                    </span>
                    <span className="text-zinc-400">→</span>
                  </button>
                </div>
              </div>

              {/* Divider matching Personal Details page transitions */}
              <div className={`border-t my-3 ${isDarkMode ? 'border-zinc-900' : 'border-zinc-200'}`} />

              {/* 6. LEGAL SECTION */}
              <div className="space-y-2">
                <span className={`text-xs font-extrabold uppercase tracking-widest text-[9.5px] px-1 block text-center w-full ${
                  isDarkMode ? 'text-zinc-500' : 'text-zinc-400'
                }`}>
                  Legal Registers
                </span>
                <div className={`border rounded-xl overflow-hidden divide-y backdrop-blur-xs transition-colors duration-200 ${
                  isDarkMode 
                    ? 'bg-zinc-900 border-zinc-800 divide-zinc-850/50' 
                    : 'bg-zinc-50 border-zinc-150 divide-zinc-200/60'
                }`}>
                  {/* Terms of Service Option */}
                  <button
                    onClick={() => setActiveModal('terms')}
                    className={`w-full flex items-center justify-between p-3.5 text-xs font-bold transition-all duration-205 cursor-pointer ${
                      isDarkMode ? 'text-zinc-300 hover:bg-zinc-900/40' : 'text-zinc-700 hover:bg-zinc-100/40'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#10b981]" />
                      <span>Terms of Service</span>
                    </span>
                    <span className="text-zinc-400">→</span>
                  </button>

                  {/* Privacy Policy Option */}
                  <button
                    onClick={() => setActiveModal('privacy')}
                    className={`w-full flex items-center justify-between p-3.5 text-xs font-bold transition-all duration-205 cursor-pointer ${
                      isDarkMode ? 'text-zinc-300 hover:bg-zinc-900/40' : 'text-zinc-700 hover:bg-zinc-100/40'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#10b981]" />
                      <span>Privacy Policy</span>
                    </span>
                    <span className="text-zinc-400">→</span>
                  </button>

                  {/* About TokenPay Option */}
                  <button
                    onClick={() => setActiveModal('about')}
                    className={`w-full flex items-center justify-between p-3.5 text-xs font-bold transition-all duration-205 cursor-pointer ${
                      isDarkMode ? 'text-zinc-300 hover:bg-zinc-900/40' : 'text-zinc-700 hover:bg-zinc-100/40'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Info className="w-4 h-4 text-[#10b981]" />
                      <span>About TokenPay App</span>
                    </span>
                    <span className="text-zinc-400">→</span>
                  </button>
                </div>
              </div>

            </div>

            {/* 7. LOGOUT BUTTON PINNED ON BOTTOM */}
            <div className={`p-4 border-t shrink-0 space-y-2 transition-colors duration-200 ${
              isDarkMode ? 'bg-zinc-900/45 border-zinc-900' : 'bg-zinc-50 border-zinc-200'
            }`}>
              {/* Core Signout button with green glow hover */}
              <button
                onClick={() => setActiveModal('logout-confirm')}
                className={`w-full py-2.5 font-mono font-black text-[10.5px] tracking-widest uppercase rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer transform active:scale-95 ${
                  isDarkMode
                    ? 'bg-[#10b981] hover:bg-[#0ea371] text-black shadow-[0_4px_12px_rgba(16,185,129,0.15)]'
                    : 'bg-[#10b981] hover:bg-[#0ea371] text-black shadow-[0_4px_12px_rgba(16,185,129,0.15)]'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Terminate & Logout</span>
              </button>
              
              <p className={`text-[8px] font-mono text-center tracking-wider uppercase ${
                isDarkMode ? 'text-zinc-650' : 'text-zinc-400'
              }`}>
                MATRIX v2.0.1 • SECURE INTERFACE
              </p>
            </div>
          </>
        )}

      </div>

      {/* --- FLOATING OVERLAY MODALS FOR SUPPORT & LEGAL INTERACTIONS --- */}
      {activeModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fadeIn text-xs">
          
          {/* Modal layout framing */}
          <div className={`border rounded-xl w-full max-w-sm overflow-hidden flex flex-col max-h-[85%] transition-colors duration-200 shadow-2xl ${
            isDarkMode 
              ? 'bg-zinc-950 border-zinc-850 text-zinc-300' 
              : 'bg-white border-zinc-200 text-zinc-800'
          }`}>
            
            {/* Modal Top Header Bar - Center Aligned */}
            <div className={`relative flex items-center justify-center px-10 py-3.5 border-b min-h-[48px] transition-colors duration-200 ${
              isDarkMode ? 'bg-[#0a0a0a] border-zinc-900' : 'bg-zinc-50 border-zinc-150'
            }`}>
              <span className="text-[10px] font-mono font-black text-[#10b981] uppercase tracking-wider text-center leading-normal">
                {activeModal === 'help-faq' && 'Help Center & FAQ'}
                {activeModal === 'report-issue' && 'Submit Bug/Issue Report'}
                {activeModal === 'rate-app' && 'Experience Rating Console'}
                {activeModal === 'contact-support' && 'TokenPay Helpdesk'}
                {activeModal === 'terms' && 'Terms of Service'}
                {activeModal === 'privacy' && 'Privacy Regulation Standard'}
                {activeModal === 'about' && 'About System Info'}
                {activeModal === 'logout-confirm' && 'Session Termination Notice'}
              </span>
              <button 
                onClick={() => setActiveModal(null)}
                className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded border text-[10px] font-bold transition-all hover:scale-105 active:scale-95 duration-201 cursor-pointer ${
                  isDarkMode 
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-[#10b981]' 
                    : 'bg-zinc-100 border-zinc-200 text-zinc-500 hover:text-zinc-805 hover:border-[#10b981]'
                }`}
              >
                ✕
              </button>
            </div>

            {/* Modal Internal Content */}
            <div className="p-5 overflow-y-auto space-y-4 font-sans text-xs leading-relaxed">
              
              {/* 1. Help Center & FAQ Modal */}
              {activeModal === 'help-faq' && (
                <div className="space-y-4">
                  <div className={`p-3.5 border rounded-xl transition-colors duration-200 ${
                    isDarkMode ? 'bg-black border-zinc-900' : 'bg-zinc-50 border-zinc-200'
                  }`}>
                    <h4 className="text-[#10b981] font-mono font-extrabold text-[11.5px] mb-1">What is TokenPay?</h4>
                    <p className={`text-[11px] leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                      TokenPay is a smart discount and peer-to-peer loyalty system. It enables shoppers to procure nutritious food products approaching expiry at high bargain levels.
                    </p>
                  </div>

                  <div className={`p-3.5 border rounded-xl transition-colors duration-200 ${
                    isDarkMode ? 'bg-black border-zinc-900' : 'bg-zinc-50 border-zinc-200'
                  }`}>
                    <h4 className="text-[#10b981] font-mono font-extrabold text-[11.5px] mb-1">How do I add funds?</h4>
                    <p className={`text-[11px] leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                      Navigate to your Wallet Hub screen. You can initiate virtual demo balance top-ups instantly, use unique voucher claim codes, or link sandbox accounts to increase available customer trade funds.
                    </p>
                  </div>

                  <div className={`p-3.5 border rounded-xl transition-colors duration-200 ${
                    isDarkMode ? 'bg-black border-zinc-900' : 'bg-zinc-50 border-zinc-200'
                  }`}>
                    <h4 className="text-[#10b981] font-mono font-extrabold text-[11.5px] mb-1">How do discounts work?</h4>
                    <p className={`text-[11px] leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                      Discounts scale exponentially based on remaining transit hours to best-before milestones. Purchase food products sooner to stop wastage and unlock high fidelity coupon badge rates.
                    </p>
                  </div>
                </div>
              )}

              {/* 2. Report an Issue Ticket Modal */}
              {activeModal === 'report-issue' && (
                <div>
                  {issueSubmitted ? (
                    <div className="p-6 text-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-[#10b981]/15 border border-[#10b981] text-[#10b981] flex items-center justify-center mx-auto shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                        <Check className="w-6 h-6" />
                      </div>
                      <h4 className={`text-xs font-bold font-display ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Ticket Authenticated!</h4>
                      <p className={`text-[10px] ${isDarkMode ? 'text-zinc-500' : 'text-zinc-450'}`}>
                        Issue submitted successfully to the support queues. System node check ready.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitIssue} className="space-y-3">
                      <div>
                        <label className={`block font-mono text-[9px] uppercase tracking-widest mb-1 font-semibold ${
                          isDarkMode ? 'text-zinc-500' : 'text-zinc-400'
                        }`}>
                          Issue Title
                        </label>
                        <input 
                          type="text" 
                          required
                          value={issueTitle}
                          onChange={(e) => setIssueTitle(e.target.value)}
                          placeholder="e.g. Transaction didn't complete / visual overlap"
                          className={`w-full border rounded-xl p-3 text-xs focus:ring-1 focus:ring-[#10b981] focus:border-[#10b981] outline-none transition-colors duration-200 ${
                            isDarkMode ? 'bg-black border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-250 text-zinc-990'
                          }`}
                        />
                      </div>

                      <div>
                        <label className={`block font-mono text-[9px] uppercase tracking-widest mb-1 font-semibold ${
                          isDarkMode ? 'text-zinc-500' : 'text-zinc-400'
                        }`}>
                          Description
                        </label>
                        <textarea 
                          rows={3}
                          required
                          value={issueDesc}
                          onChange={(e) => setIssueDesc(e.target.value)}
                          placeholder="Detailed action loop / reproduction state..."
                          className={`w-full border rounded-xl p-3 text-xs focus:ring-1 focus:ring-[#10b981] focus:border-[#10b981] outline-none resize-none transition-colors duration-200 ${
                            isDarkMode ? 'bg-black border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-250 text-zinc-990'
                          }`}
                        />
                      </div>

                      <div>
                        <label className={`block font-mono text-[9px] uppercase tracking-widest mb-1 font-semibold ${
                          isDarkMode ? 'text-zinc-500' : 'text-zinc-400'
                        }`}>
                          Priority Priority Threshold
                        </label>
                        <div className="grid grid-cols-3 gap-1.55">
                          {(['Low', 'Medium', 'High'] as const).map(p => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setIssuePriority(p)}
                              className={`py-1.5 rounded-xl border text-[10px] font-mono font-bold transition-all cursor-pointer ${
                                issuePriority === p 
                                  ? 'bg-[#10b981]/20 border-[#10b981] text-[#10b981] shadow-[0_0_6px_rgba(16,185,129,0.25)]' 
                                  : isDarkMode 
                                    ? 'bg-black border-zinc-850 text-zinc-500 hover:border-zinc-700' 
                                    : 'bg-zinc-50 border-zinc-200 text-zinc-500 hover:border-zinc-300'
                              }`}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="submit"
                        className={`w-full mt-2 py-2.5 border rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          isDarkMode 
                            ? 'bg-black hover:bg-[#10b981]/15 border-[#10b981]/45 text-[#10b981] hover:text-white hover:border-[#10b981] hover:shadow-[0_0_10px_rgba(16,185,129,0.3)]' 
                            : 'bg-zinc-100 hover:bg-[#10b981]/10 border-zinc-250 text-emerald-800 border-[#10b981]/30 hover:border-[#10b981] hover:shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                        }`}
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit Issue Ticket</span>
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* 3. Star Rating Component */}
              {activeModal === 'rate-app' && (
                <div className="space-y-4 py-2 text-center">
                  {ratingSubmitted ? (
                    <div className="py-4 space-y-3">
                      <div className="w-12 h-12 rounded-full bg-[#10b981]/15 border border-[#10b981] text-[#10b981] flex items-center justify-center mx-auto shadow-[0_0_10px_rgba(16,185,129,0.3)] uppercase text-center">
                        ✓
                      </div>
                      <h4 className={`text-xs font-bold font-display ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Thank you for rating!</h4>
                      <p className={`text-[10px] ${isDarkMode ? 'text-zinc-500' : 'text-zinc-450'}`}>
                        Your verification score updates the ecosystem performance.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <p className={`text-[11px] font-mono ${isDarkMode ? 'text-zinc-400' : 'text-zinc-650'}`}>
                        Select rating score for our TokenPay sandbox application:
                      </p>

                      {/* Interactive star buttons with hover green glow */}
                      <div className="flex items-center justify-center gap-2">
                        {[1, 2, 3, 4, 5].map(starNum => {
                          const isLit = (hoverRating || rating) >= starNum;
                          return (
                            <button
                              key={starNum}
                              type="button"
                              onClick={() => setRating(starNum)}
                              onMouseEnter={() => setHoverRating(starNum)}
                              onMouseLeave={() => setHoverRating(0)}
                              className="p-1 focus:outline-none cursor-pointer transition-transform duration-100 active:scale-90"
                            >
                              <Star 
                                className={`w-7 h-7 transition-all ${
                                  isLit 
                                    ? 'text-[#10b981] fill-[#10b981] drop-shadow-[0_0_8px_rgba(16,185,129,0.6)]' 
                                    : isDarkMode ? 'text-zinc-800' : 'text-zinc-300'
                                }`} 
                              />
                            </button>
                          );
                        })}
                      </div>

                      <div className={`pt-2 text-[9px] font-mono uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-450'}`}>
                        Status: {rating > 0 ? `${rating} / 5 Stars` : 'Click to state score'}
                      </div>

                      <button
                        onClick={handleSubmitRating}
                        disabled={rating === 0}
                        className={`w-full py-2.5 rounded-xl text-xs font-mono font-bold transition-all ${
                          rating > 0
                            ? isDarkMode
                              ? 'bg-black hover:bg-[#10b981]/15 border border-[#10b981] text-[#10b981] hover:text-white cursor-pointer shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                              : 'bg-zinc-100 hover:bg-[#10b981]/10 border-zinc-255 border-[#10b981] text-[#10b981] cursor-pointer shadow-[0_0_8px_rgba(16,185,129,0.1)]'
                            : 'bg-zinc-200 border border-zinc-200 text-zinc-400 cursor-not-allowed'
                        }`}
                      >
                        Submit Rating
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 4. Contact support details */}
              {activeModal === 'contact-support' && (
                <div className="space-y-3 py-1">
                  <div className={`p-3.5 border rounded-xl flex items-center gap-3 transition-colors duration-200 ${
                    isDarkMode ? 'bg-black border-zinc-850' : 'bg-zinc-50 border-zinc-200'
                  }`}>
                    <div className={`p-2 rounded-lg border shrink-0 ${
                      isDarkMode ? 'bg-[#10b981]/10 border-[#10b981]/25 text-[#10b981]' : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    }`}>
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className={`block text-[8.5px] font-mono uppercase tracking-wider ${isDarkMode ? 'text-zinc-505' : 'text-zinc-455'}`}>Helpdesk e-Mail</span>
                      <a href="mailto:support@tokenpay.com" className={`font-mono text-[11px] select-all font-bold block truncate hover:underline ${
                        isDarkMode ? 'text-white' : 'text-zinc-900'
                      }`}>
                        support@tokenpay.com
                      </a>
                    </div>
                  </div>

                  <div className={`p-3.5 border rounded-xl flex items-center gap-3 transition-colors duration-200 ${
                    isDarkMode ? 'bg-black border-zinc-850' : 'bg-zinc-50 border-zinc-200'
                  }`}>
                    <div className={`p-2 rounded-lg border shrink-0 ${
                      isDarkMode ? 'bg-[#10b981]/10 border-[#10b981]/25 text-[#10b981]' : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    }`}>
                      <Phone className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className={`block text-[8.5px] font-mono uppercase tracking-wider ${isDarkMode ? 'text-zinc-505' : 'text-zinc-455'}`}>Helpdesk Support Line</span>
                      <a href="tel:+260977123456" className={`font-mono text-[11px] select-all font-bold block hover:underline ${
                        isDarkMode ? 'text-white' : 'text-zinc-900'
                      }`}>
                        +260 977 123456
                      </a>
                    </div>
                  </div>

                  <div className={`p-3 border rounded-xl space-y-1 text-center transition-colors duration-200 ${
                    isDarkMode ? 'bg-zinc-900/40 border-zinc-900' : 'bg-zinc-100/50 border-zinc-200'
                  }`}>
                    <span className={`text-[8.5px] font-mono uppercase tracking-widest block ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Response Time Target</span>
                    <p className={`text-[10px] font-mono font-bold leading-normal ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                      SLA standard response in under <strong className="text-[#10b981]">15 Minutes</strong>.
                    </p>
                  </div>
                </div>
              )}

              {/* 5. Terms of Service Modal */}
              {activeModal === 'terms' && (
                <div className={`space-y-3 max-h-56 overflow-y-auto pr-1 font-mono text-[9.5px] text-left transition-colors duration-200 ${
                  isDarkMode ? 'text-zinc-400' : 'text-zinc-600'
                }`}>
                  <p className={`text-[10.5px] font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>1. Standard Sandbox Trading License</p>
                  <p>
                    By activating system modules, you interact with TokenPay simulated sandbox models. Any trade operations, reward tokens generated, and voucher codes claimed hold visual representation utility for testing purposes.
                  </p>
                  <p className={`text-[10.5px] font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>2. Digital Asset Mitigation</p>
                  <p>
                    User balance variables under standard simulation remain strictly locked to local frame configurations.
                  </p>
                  <p className={`text-[10.5px] font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>3. Acceptable Sandboxing Usage</p>
                  <p>
                    Do not submit malicious load vectors or interrupt simulation networks. Automated rate restrictions govern matrix verification checks securely.
                  </p>
                </div>
              )}

              {/* 6. Privacy Policy Modal */}
              {activeModal === 'privacy' && (
                <div className={`space-y-3 max-h-56 overflow-y-auto pr-1 font-mono text-[9.5px] text-left transition-colors duration-200 ${
                  isDarkMode ? 'text-zinc-400' : 'text-zinc-600'
                }`}>
                  <p className={`text-[10.5px] font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>1. Zero Shared Data Ledger</p>
                  <p>
                    All active profile names, submitted tickets, and customized ratings are persisted locally. Real-time connections to intermediate databases are managed client-side without external trackers.
                  </p>
                  <p className={`text-[10.5px] font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>2. Local Storage Tokenization</p>
                  <p>
                    Wallet data storage, cart quantities, and customer actions use standard cache boundaries. No external reporting of account identifiers or analytical signals is established.
                  </p>
                  <p className={`text-[10.5px] font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>3. Access Verification Rights</p>
                  <p>
                    You govern full control of physical memory variables. Cleared application cached data resets the simulator completely to primary default configurations.
                  </p>
                </div>
              )}

              {/* 7. About TokenPay Modal */}
              {activeModal === 'about' && (
                <div className={`space-y-3 font-mono text-[10px] text-left transition-colors duration-200 ${
                  isDarkMode ? 'text-zinc-400' : 'text-zinc-600'
                }`}>
                  <div className={`p-3.5 border rounded-xl text-center space-y-1.5 transition-colors duration-200 ${
                    isDarkMode ? 'bg-black border-zinc-850' : 'bg-zinc-50 border-zinc-200'
                  }`}>
                    <h4 className="text-[#10b981] font-black text-[12px] uppercase">TokenPay Simulator</h4>
                    <span className="inline-block px-1.5 py-0.5 bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/25 rounded text-[8.5px] font-black">
                      VERSION v2.0.1
                    </span>
                  </div>

                  <p className={`text-xs ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Developed as a high-fidelity sustainable logistics and e-commerce model, TokenPay matches near-expiry stock files to conscious shoppers dynamically.
                  </p>

                  <div className={`border-t w-full pt-2 text-[9.5px] ${isDarkMode ? 'border-zinc-900' : 'border-zinc-200'}`}>
                    <div className="flex justify-between py-1">
                      <span className={`${isDarkMode ? 'text-zinc-500' : 'text-zinc-450'}`}>Node Architecture:</span>
                      <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-zinc-805'}`}>React + Tailwind</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className={`${isDarkMode ? 'text-zinc-500' : 'text-zinc-455'}`}>Lead System:</span>
                      <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-zinc-805'}`}>Loyalty Engine</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className={`${isDarkMode ? 'text-zinc-500' : 'text-zinc-455'}`}>Security Shield:</span>
                      <span className="text-[#10b981] font-bold">AES Verified</span>
                    </div>
                  </div>
                </div>
              )}

              {/* 8. Logout Confirmation Dialog */}
              {activeModal === 'logout-confirm' && (
                <div className="space-y-4 text-center">
                  <p className={`font-mono text-[10.5px] ${isDarkMode ? 'text-white' : 'text-zinc-700'}`}>
                    Are you sure you want to logout? This will terminate your current active shopping session and return to the credentials setup view.
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                    {/* Stay on current view */}
                    <button
                      onClick={() => setActiveModal(null)}
                      className={`py-2 rounded-xl border font-bold transition-all cursor-pointer ${
                        isDarkMode 
                          ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700' 
                          : 'bg-zinc-100 border-zinc-200 text-zinc-600 hover:text-zinc-800'
                      }`}
                    >
                      Cancel
                    </button>

                    {/* Proceed with real logout */}
                    <button
                      onClick={() => {
                        logout();
                        setActiveModal(null);
                        onClose();
                      }}
                      className="py-2 rounded-xl bg-red-950 text-red-455 hover:bg-red-900 hover:text-white border border-red-500/20 font-bold hover:shadow-[0_0_8px_rgba(239,68,68,0.35)] transition-all cursor-pointer"
                    >
                      Yes, Logout
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* Modal Bottom Footer (except confirmation) */}
            {activeModal !== 'logout-confirm' && (
              <div className={`p-3 border-t text-right transition-colors duration-200 ${
                isDarkMode ? 'bg-[#0a0a0a] border-zinc-900' : 'bg-zinc-50 border-zinc-150'
              }`}>
                <button
                  onClick={() => setActiveModal(null)}
                  className={`px-3.5 py-1.5 border hover:border-[#10b981] text-[#10b981] hover:text-white text-[9.5px] font-mono rounded-xl transition-all cursor-pointer ${
                    isDarkMode 
                      ? 'bg-black border-zinc-805 hover:bg-zinc-950 hover:shadow-[0_0_6px_#10b981]' 
                      : 'bg-zinc-100 border-zinc-250 hover:bg-[#10b981]/10 hover:shadow-[0_0_6px_#10b981]'
                  }`}
                >
                  Apply & Acknowledge
                </button>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};
