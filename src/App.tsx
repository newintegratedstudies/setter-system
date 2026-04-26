import React, { useState, useEffect } from 'react';
import { 
  Users, 
  MessageSquare, 
  BarChart3, 
  BookOpen, 
  Send, 
  CheckCircle2, 
  TrendingUp, 
  AlertCircle,
  ChevronRight,
  BookMarked,
  UserPlus,
  Mail,
  Phone,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { getSetterResponse, scoreLead } from './services/geminiService';

// Mock KPI Data
const kpiData = [
  { name: 'Mon', leads: 45, bookings: 12 },
  { name: 'Tue', leads: 52, bookings: 15 },
  { name: 'Wed', leads: 38, bookings: 10 },
  { name: 'Thu', leads: 65, bookings: 22 },
  { name: 'Fri', leads: 48, bookings: 18 },
  { name: 'Sat', leads: 30, bookings: 8 },
  { name: 'Sun', leads: 25, bookings: 5 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('ops');
  const [input, setInput] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [scoringData, setScoringData] = useState<any>(null);

  const handleWhatsAppSend = () => {
    if (!aiResponse) return;
    
    // Extract just the message part from the AI response (everything after "Message:")
    const messageMatch = aiResponse.match(/Message:\s*([\s\S]*)/i);
    const cleanMessage = messageMatch ? messageMatch[1].trim() : aiResponse;
    
    const encodedMessage = encodeURIComponent(cleanMessage);
    const formattedPhone = phoneNumber.replace(/\D/g, '');
    const url = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
    window.open(url, '_blank');
  };

  const handleGenerate = async () => {
    if (!input) return;
    setLoading(true);
    try {
      const res = await getSetterResponse(input);
      setAiResponse(res);
    } catch (err) {
      console.error(err);
      setAiResponse("Error generating response. Check API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleScore = async () => {
    if (!input) return;
    setLoading(true);
    try {
      const res = await scoreLead(input);
      // Try to parse JSON from AI response
      const jsonMatch = res.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        setScoringData(JSON.parse(jsonMatch[0]));
      } else {
        setScoringData({ score: '?', reasoning: res });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      {/* Sidebar / Nav */}
      <nav className="fixed top-0 left-0 w-full bg-white border-b border-slate-200 z-50 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <TrendingUp size={20} />
          </div>
          <span className="font-bold text-xl tracking-tight">CenteIA <span className="text-blue-600 font-black">PRO</span></span>
        </div>
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <TabButton active={activeTab === 'ops'} onClick={() => setActiveTab('ops')} icon={<MessageSquare size={16} />} label="Setter Ops" />
          <TabButton active={activeTab === 'capture'} onClick={() => setActiveTab('capture')} icon={<UserPlus size={16} />} label="Lead Form" />
          <TabButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<BarChart3 size={16} />} label="KPIs" />
          <TabButton active={activeTab === 'docs'} onClick={() => setActiveTab('docs')} icon={<BookOpen size={16} />} label="SOPs" />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-xs font-semibold text-slate-500 uppercase">System Status</span>
            <span className="text-sm font-bold text-green-600 flex items-center gap-1">
              <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse" /> Live
            </span>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'ops' && (
            <motion.div 
              key="ops"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              {/* Left Side: Input */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Send className="text-blue-600" size={18} /> Lead Processing
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase ml-1">Context / Message</label>
                      <textarea 
                        className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none mt-1"
                        placeholder="Paste lead message or data here..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase ml-1">Lead Phone (WhatsApp)</label>
                      <input 
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all mt-1"
                        placeholder="+34 600 000 000"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex gap-4 mt-6">
                    <button 
                      onClick={handleGenerate}
                      disabled={loading}
                      className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md active:scale-[0.98] disabled:opacity-50"
                    >
                      Generate Reply AI
                    </button>
                    <button 
                      onClick={handleScore}
                      disabled={loading}
                      className="px-6 bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-black transition-all shadow-md active:scale-[0.98] disabled:opacity-50"
                    >
                      Score Lead
                    </button>
                  </div>
                </div>

                {scoringData && (
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-bold flex items-center gap-2">
                        <CheckCircle2 size={18} className="text-green-600" /> Scoring Result
                      </h3>
                      <div className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                        scoringData.priority === 'High' ? "bg-red-100 text-red-600" :
                        scoringData.priority === 'Medium' ? "bg-orange-100 text-orange-600" :
                        "bg-blue-100 text-blue-600"
                      )}>
                        {scoringData.priority} Priority
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-5xl font-black text-slate-900">{scoringData.score}<span className="text-xl text-slate-400">/10</span></div>
                      <p className="text-slate-600 text-sm">{scoringData.reasoning}</p>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Right Side: Output */}
              <div className="bg-[#1E293B] text-slate-100 p-8 rounded-2xl shadow-xl min-h-[400px] flex flex-col">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-700">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-ping" /> Setter Assistant Output
                  </h3>
                  <button 
                    onClick={() => navigator.clipboard.writeText(aiResponse)}
                    className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    Copy
                  </button>
                  <button 
                    onClick={handleWhatsAppSend}
                    disabled={!aiResponse || !phoneNumber}
                    className="text-xs bg-green-600 hover:bg-green-500 disabled:opacity-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 text-white font-bold"
                  >
                    Send WhatsApp
                  </button>
                </div>
                
                {loading ? (
                  <div className="flex-1 flex flex-col items-center justify-center gap-4 text-slate-400">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <span>Analyzing Lead & Generating Script...</span>
                  </div>
                ) : aiResponse ? (
                  <div className="flex-1 overflow-y-auto custom-scrollbar prose prose-invert">
                    <ReactMarkdown>{aiResponse}</ReactMarkdown>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center gap-4 text-slate-500 italic text-center">
                    <MessageSquare size={48} />
                    <p>Enter lead data on the left to start.<br />AI will generate a personalized response and strategy.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'capture' && (
            <motion.div
              key="capture"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <LeadCaptureForm />
            </motion.div>
          )}

          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-8"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Leads This Week" value="303" trend="+12%" icon={<Users className="text-blue-600" />} />
                <StatCard label="Booking Rate" value="38.2%" trend="+4%" icon={<TrendingUp className="text-green-600" />} />
                <StatCard label="Avg Response Time" value="4m 12s" trend="-2m" icon={<Send className="text-orange-600" />} />
                <StatCard label="Enrollment Rate" value="14.5%" trend="+2%" icon={<BookMarked className="text-purple-600" />} />
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="font-bold mb-6 flex items-center gap-2"><BarChart3 size={18} /> Leads vs Bookings</h3>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={kpiData}>
                        <defs>
                          <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                        <Area type="monotone" dataKey="leads" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorLeads)" />
                        <Area type="monotone" dataKey="bookings" stroke="#059669" strokeWidth={3} fillOpacity={0} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="font-bold mb-6 flex items-center gap-2"><Users size={18} /> Setter Ranking</h3>
                  <div className="space-y-4">
                    <SetterRank name="Dani (Postgrad)" bookings={42} rate="45%" img="https://i.pravatar.cc/150?u=dani" />
                    <SetterRank name="Elena (Postgrad)" bookings={38} rate="42%" img="https://i.pravatar.cc/150?u=elena" />
                    <SetterRank name="Marc (Postgrad)" bookings={25} rate="38%" img="https://i.pravatar.cc/150?u=marc" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'docs' && (
            <motion.div 
              key="docs"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white p-10 rounded-2xl border border-slate-200 shadow-sm max-w-4xl mx-auto prose prose-slate max-w-none"
            >
              <ReactMarkdown>{`
# CenteIA PRO: Lead Setter Department Manual

## Phase 1 - The Pilot (0-30 Days)
Our goal is to reach an **Internal 5-minute Speed-to-Lead**.

### 1. The Workflow
1. **Source**: Lead fills Instagram/Facebook form or joins WhatsApp Group.
2. **Alert**: Setter gets notification on GoHighLevel Mobile App.
3. **Contact**: WhatsApp message sent immediately using the templates.
4. **Qualify**: Ask the 3 Power Questions (Interest, Time, Profile).
5. **Book**: Send the Calendar link if qualified.

### 2. Core Scripts
#### WhatsApp First Contact
"Hi [Name]! Welcome to the CenteIA family 🚀 I saw you just registered for **IA 3 en 4**. I'm [MyName], part of Jordi and Armand's team. Did you manage to join the WhatsApp group already?"

#### Objection: "I don't have time"
"I totally get you, [Name]. That's exactly why we use AI—to get you that time back. If I show you how to automate your daily tasks in 15 mins, would you be open to a quick chat?"

### 3. Recruitment Strategy
We hire **Postgraduate Students** because:
- They understand the technical depth of CenteIA.
- They have a professional, fresh voice.
- They are eager to learn from pioneers like Jordi Segura.

---
*Created with ❤️ for CenteIA PRO*
              `}</ReactMarkdown>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-semibold text-sm",
        active 
          ? "bg-white text-blue-600 shadow-sm" 
          : "text-slate-500 hover:text-slate-900"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function StatCard({ label, value, trend, icon }: { label: string, value: string, trend: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <div className="p-2 bg-slate-50 rounded-xl">{icon}</div>
        <span className={cn(
          "text-xs font-bold px-2 py-0.5 rounded-full",
          trend.startsWith('+') ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
        )}>
          {trend}
        </span>
      </div>
      <div className="text-3xl font-black text-slate-900">{value}</div>
      <div className="text-sm font-medium text-slate-500">{label}</div>
    </div>
  );
}

function SetterRank({ name, bookings, rate, img }: { name: string, bookings: number, rate: string, img: string }) {
  return (
    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
      <div className="flex items-center gap-3">
        <img src={img} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt={name} />
        <div>
          <div className="font-bold text-sm tracking-tight">{name}</div>
          <div className="text-xs text-slate-500">Booking Rate: {rate}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-lg font-black text-slate-900">{bookings}</div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Bookings</div>
      </div>
    </div>
  );
}

function LeadCaptureForm() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    // Simulate API call
    setTimeout(() => {
      setStatus('success');
      setFormData({ name: '', email: '', phone: '' });
      setTimeout(() => setStatus('idle'), 3000);
    }, 1500);
  };

  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mx-auto mb-4">
          <UserPlus size={32} />
        </div>
        <h2 className="text-2xl font-black text-slate-900">New Lead Intake</h2>
        <p className="text-slate-500 font-medium">Add manual leads to CenteIA PRO pipeline</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <User size={16} className="text-slate-400" /> Full Name
          </label>
          <input
            required
            type="text"
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
            placeholder="Juan Perez"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Mail size={16} className="text-slate-400" /> Email Address
          </label>
          <input
            required
            type="email"
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
            placeholder="juan@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Phone size={16} className="text-slate-400" /> WhatsApp Number
          </label>
          <input
            required
            type="tel"
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
            placeholder="+34 600 000 000"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>

        <button
          type="submit"
          disabled={status !== 'idle'}
          className={cn(
            "w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2",
            status === 'success' ? "bg-green-600 text-white" : "bg-blue-600 text-white hover:bg-blue-700"
          )}
        >
          {status === 'submitting' ? (
            <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
          ) : status === 'success' ? (
            <>
              <CheckCircle2 size={24} />
              Lead Added!
            </>
          ) : (
            'Capture Lead'
          )}
        </button>
      </form>

      <div className="mt-8 p-4 bg-blue-50 rounded-2xl flex items-start gap-3">
        <AlertCircle className="text-blue-600 mt-0.5" size={18} />
        <p className="text-xs text-blue-800 font-medium leading-relaxed">
          Manual leads are automatically tagged as <strong>#InternalSource</strong> and assigned to the next available setter in the round-robin queue.
        </p>
      </div>
    </div>
  );
}
