import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import { 
  User, Settings, Bell, Leaf, HelpCircle, Mail, Phone, Globe, Coins, ShieldCheck, 
  ChevronRight, LogOut, Check, SlidersHorizontal, MessageSquare, Send
} from 'lucide-react';

interface CustomerSettingsScreenProps {
  onOpenGlobalSettings: () => void;
}

export const CustomerSettingsScreen: React.FC<CustomerSettingsScreenProps> = ({
  onOpenGlobalSettings
}) => {
  const { user, logout, theme, setTheme, isDarkMode } = useAuth();
  const { wallet } = useWallet();

  // Profile fields helper overrides
  const [profileName, setProfileName] = useState(user?.name || 'Emmanuel Mwansa');
  const [phone, setPhone] = useState('+260 977 123456');
  const [supportText, setSupportText] = useState('');
  const [supportMessageSent, setSupportMessageSent] = useState(false);

  // App settings state indicators
  const [pushEnabled, setPushEnabled] = useState(true);
  const [expiryAlerts, setExpiryAlerts] = useState(true);

  const handleSendSupport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportText.trim()) return;
    setSupportMessageSent(true);
    setSupportText('');
    setTimeout(() => setSupportMessageSent(false), 3000);
  };

  return (
    <div className={`flex flex-col flex-1 select-none overflow-y-auto animate-fadeIn pb-6 transition-colors duration-200 ${
      isDarkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-white text-zinc-900 shadow-inner'
    }`}>
      {/* Header Profile Summary */}
      <div className={`px-5 pt-6 pb-4 border-b flex items-center gap-4 transition-colors duration-200 ${
        isDarkMode ? 'border-zinc-900 bg-zinc-900/50' : 'border-zinc-250 bg-zinc-50'
      }`}>
        <div className="w-14 h-14 rounded-full bg-[#10B981] text-zinc-950 font-black text-xl flex items-center justify-center uppercase shadow-lg shadow-[#10B981]/15 shrink-0">
          {profileName.slice(0, 2)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className={`text-base font-black truncate leading-snug font-display ${
            isDarkMode ? 'text-white' : 'text-zinc-900'
          }`}>
            {profileName}
          </h3>
          <p className={`text-[10px] font-bold tracking-widest uppercase font-mono mt-0.5 ${
            isDarkMode ? 'text-zinc-400' : 'text-zinc-500'
          }`}>
            Customer Profile
          </p>
          <span className={`text-xs font-mono block truncate mt-0.5 ${
            isDarkMode ? 'text-zinc-500' : 'text-zinc-450'
          }`}>{user?.email}</span>
        </div>
      </div>

      {/* Settings Form Body Container */}
      <div className="mt-4 px-5 space-y-4">
        {/* Section 1: Personal Details */}
        <div>
          <h4 className={`text-xs font-extrabold uppercase tracking-widest text-[9.5px] mb-2 px-1 ${
            isDarkMode ? 'text-zinc-500' : 'text-zinc-400'
          }`}>
            Personal Details
          </h4>
          <div className={`border rounded-xl overflow-hidden divide-y backdrop-blur-xs transition-colors duration-200 ${
            isDarkMode 
              ? 'bg-zinc-900 border-zinc-800 divide-zinc-850/50' 
              : 'bg-zinc-50 border-zinc-150 divide-zinc-200/60'
          }`}>
            {/* Phone */}
            <div className="flex items-center justify-between p-3.5 text-xs">
              <span className="text-zinc-400 flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#10B981]" />
                <span>Phone:</span>
              </span>
              <input 
                type="text" 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)}
                className={`bg-transparent text-right font-bold select-text focus:outline-none focus:ring-1 focus:ring-[#10B981] rounded px-1 min-w-[130px] ${
                  isDarkMode ? 'text-white' : 'text-zinc-900'
                }`}
              />
            </div>
          </div>
        </div>



        {/* Section 3: System & Theme */}
        <div>
          <h4 className={`text-xs font-extrabold uppercase tracking-widest text-[9.5px] mb-2 px-1 ${
            isDarkMode ? 'text-zinc-500' : 'text-zinc-400'
          }`}>
            System & Theme
          </h4>
          <div className={`border rounded-xl overflow-hidden divide-y backdrop-blur-xs transition-colors duration-200 ${
            isDarkMode 
              ? 'bg-zinc-900 border-zinc-800 divide-zinc-850/50' 
              : 'bg-zinc-50 border-zinc-150 divide-zinc-200/60'
          }`}>
            {/* Theme selector - 2 Modes (Light and Dark only) */}
            <div className="flex items-center justify-between p-3.5 text-xs">
              <span className="text-zinc-400 flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#10B981]" />
                <span>Adaptive Theme:</span>
              </span>
              <select 
                value={theme === 'system' ? 'dark' : theme}
                onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
                className={`p-1 px-2.5 border rounded font-bold cursor-pointer focus:outline-none ${
                  isDarkMode 
                    ? 'bg-zinc-950 text-white border-zinc-800' 
                    : 'bg-white text-zinc-900 border-zinc-200'
                }`}
              >
                <option value="light">Light Theme</option>
                <option value="dark">Dark Theme</option>
              </select>
            </div>

            {/* Notification alert togglers */}
            <div className="flex items-center justify-between p-3.5 text-xs">
              <span className="text-zinc-400 flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#10B981]" />
                <span>Bargain Push Notifications</span>
              </span>
              <input 
                type="checkbox" 
                checked={pushEnabled}
                onChange={(e) => setPushEnabled(e.target.checked)}
                className="w-4 h-4 rounded text-[#10B981] border-zinc-800 bg-zinc-950"
              />
            </div>

            {/* Expiry alerts */}
            <div className="flex items-center justify-between p-3.5 text-xs">
              <span className="text-zinc-400 flex items-center gap-2 text-left">
                <Leaf className="w-4 h-4 text-[#10B981]" />
                <span>Waste Expiry Hot Reminders</span>
              </span>
              <input 
                type="checkbox" 
                checked={expiryAlerts}
                onChange={(e) => setExpiryAlerts(e.target.checked)}
                className="w-4 h-4 rounded text-[#10B981] border-zinc-800 bg-zinc-950"
              />
            </div>
          </div>
        </div>

        {/* Global Settings Trigger */}
        <button
          onClick={onOpenGlobalSettings}
          className={`w-full p-4 border text-xs font-bold rounded-xl transition-all flex items-center justify-between cursor-pointer ${
            isDarkMode 
              ? 'bg-zinc-900 hover:bg-zinc-855 border-zinc-800 text-white' 
              : 'bg-zinc-50 hover:bg-zinc-100/80 border-zinc-200 text-zinc-950'
          }`}
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#10B981]" />
            <span>Open Advanced Settings</span>
          </span>
          <ChevronRight className="w-4 h-4 text-zinc-500" />
        </button>

        {/* Custom Support Live Chat form */}
        <div className={`border p-4 rounded-xl space-y-3 transition-colors duration-200 ${
          isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-150 shadow-xs'
        }`}>
          <h4 className={`text-xs font-extrabold flex items-center gap-1.5 ${
            isDarkMode ? 'text-zinc-350' : 'text-zinc-700'
          }`}>
            <HelpCircle className="w-4 h-4 text-[#10B981]" />
            <span>Contact Store Support</span>
          </h4>
          <p className="text-[10px] text-zinc-500 leading-normal">
            Have an issue with an expired product or payment tokens? Ask store managers directly.
          </p>
          <form onSubmit={handleSendSupport} className="flex gap-2">
            <input 
              type="text" 
              placeholder="Type message..." 
              value={supportText}
              onChange={(e) => setSupportText(e.target.value)}
              className={`flex-1 px-3 py-1.5 border text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-[#10B981] placeholder-zinc-500 ${
                isDarkMode 
                  ? 'bg-zinc-950 border-zinc-800 text-white' 
                  : 'bg-white border-zinc-200 text-zinc-950'
              }`}
            />
            <button 
              type="submit"
              className="px-3 bg-[#10B981] hover:opacity-95 active:scale-95 text-zinc-950 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
          {supportMessageSent && (
            <p className="text-[10px] text-green-500 font-bold text-center">Message submitted to support queues!</p>
          )}
        </div>

        {/* App Log out button */}
        <button
          onClick={logout}
          className="w-full py-3 border border-red-500/25 bg-red-950/10 hover:bg-red-950/25 text-red-500 rounded-xl text-xs font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2 cursor-pointer transform active:scale-95"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout Account</span>
        </button>
      </div>
    </div>
  );
};
