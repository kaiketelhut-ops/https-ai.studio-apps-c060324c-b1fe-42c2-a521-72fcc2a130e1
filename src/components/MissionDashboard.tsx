import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Database, 
  ShieldCheck, 
  Terminal, 
  Cpu, 
  Zap, 
  Lock, 
  Unlock,
  AlertTriangle,
  RefreshCw,
  Search,
  FileText,
  Image as ImageIcon,
  HardDrive
} from 'lucide-react';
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
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';
import { TelemetryData, ArchiveFile, MissionState } from '../types';

// --- Mock Data Generators ---
const generateTelemetry = (count: number): TelemetryData[] => {
  return Array.from({ length: count }, (_, i) => ({
    timestamp: Date.now() - (count - i) * 1000,
    cpu: 20 + Math.random() * 40,
    memory: 45 + Math.random() * 10,
    network: 10 + Math.random() * 80,
    silica_temp: 32 + Math.random() * 5,
    borophene_stability: 98 + Math.random() * 2,
  }));
};

const MOCK_ARCHIVE: ArchiveFile[] = [
  { id: '1', name: 'mission_log_36883_001.log', size: '1.2 GB', type: 'log', lastModified: '2026-03-27 08:00', encrypted: true },
  { id: '2', name: 'telemetry_8k_v1.dat', size: '450 GB', type: 'data', lastModified: '2026-03-27 09:15', encrypted: true },
  { id: '3', name: 'silica_record_shard_A.bin', size: '1.2 TB', type: 'data', lastModified: '2026-03-26 22:30', encrypted: true },
  { id: '4', name: 'orbital_scan_08nm.png', size: '85 MB', type: 'image', lastModified: '2026-03-27 12:00', encrypted: false },
  { id: '5', name: 'truth_advertiser_manifest.json', size: '4 KB', type: 'data', lastModified: '2026-03-27 14:00', encrypted: true },
];

// --- Components ---

const Logo = () => (
  <div className="relative w-10 h-10 flex items-center justify-center">
    <motion.div 
      className="absolute inset-0 bg-blue-600 rounded-lg rotate-45 opacity-20"
      animate={{ rotate: [45, 90, 45], scale: [1, 1.1, 1] }}
      transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
    />
    <div className="relative w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-700 rounded-lg shadow-lg flex items-center justify-center border border-blue-400/30">
      <div className="w-4 h-4 border-2 border-white rounded-full" />
    </div>
  </div>
);

const CollegeLogo = () => (
  <div className="w-6 h-6 border border-zinc-700 relative overflow-hidden bg-zinc-900 rounded-sm">
    <div className="absolute top-0 left-0 w-full h-full bg-emerald-600" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }} />
    <div className="absolute top-0 left-0 w-full h-full bg-slate-500" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }} />
  </div>
);

const Header = ({ state }: { state: MissionState }) => (
  <header className="border-b border-zinc-800 bg-black/50 backdrop-blur-md p-4 flex items-center justify-between sticky top-0 z-50">
    <div className="flex items-center gap-4">
      <Logo />
      <div>
        <h1 className="text-xs font-mono uppercase tracking-widest text-zinc-500">System Node</h1>
        <h2 className="text-lg font-serif italic text-zinc-100">oeneyeOS-36883 Mission-Daemon</h2>
      </div>
    </div>
    <div className="flex items-center gap-8">
      <div className="hidden md:flex items-center gap-2 pr-8 border-r border-zinc-800">
        <CollegeLogo />
        <div className="text-[9px] font-mono leading-tight text-zinc-500 uppercase">
          Ostpreußen-russe-Gakushūjo<br/>
          <span className="text-zinc-600">Further Education College</span>
        </div>
      </div>
      <div className="text-right">
        <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-tighter">Daemon Status</div>
        <div className={cn(
          "text-xs font-mono font-bold flex items-center gap-1.5 justify-end",
          state.daemonStatus === 'ACTIVE' ? "text-emerald-500" : "text-amber-500"
        )}>
          <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
          {state.daemonStatus}
        </div>
      </div>
      <div className="text-right hidden sm:block">
        <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-tighter">Archive Load</div>
        <div className="text-xs font-mono text-zinc-100">{state.archiveSize} / 5.5 TB</div>
      </div>
      <div className="text-right hidden sm:block">
        <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-tighter">Uptime</div>
        <div className="text-xs font-mono text-zinc-100">{state.uptime}</div>
      </div>
      <div className="pl-4 border-l border-zinc-800">
        <Lock className={cn("w-5 h-5", state.truthToken ? "text-emerald-500" : "text-zinc-700")} />
      </div>
    </div>
  </header>
);

const TelemetryCard = ({ data }: { data: TelemetryData[] }) => (
  <div className="bg-zinc-950 border border-zinc-900 p-4 rounded-sm flex flex-col gap-4">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Cpu className="w-4 h-4 text-zinc-500" />
        <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">8K 1x4 Telemetry Stream</span>
      </div>
      <div className="flex gap-4">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 bg-emerald-500/50 rounded-full" />
          <span className="text-[9px] font-mono text-zinc-500">CPU</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 bg-blue-500/50 rounded-full" />
          <span className="text-[9px] font-mono text-zinc-500">MEM</span>
        </div>
      </div>
    </div>
    
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
          <XAxis 
            dataKey="timestamp" 
            hide 
          />
          <YAxis 
            domain={[0, 100]} 
            tick={{ fontSize: 9, fill: '#52525b', fontFamily: 'monospace' }} 
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', fontSize: '10px', fontFamily: 'monospace' }}
            itemStyle={{ padding: '0' }}
          />
          <Area 
            type="monotone" 
            dataKey="cpu" 
            stroke="#10b981" 
            fillOpacity={1} 
            fill="url(#colorCpu)" 
            strokeWidth={1}
            isAnimationActive={false}
          />
          <Area 
            type="monotone" 
            dataKey="memory" 
            stroke="#3b82f6" 
            fillOpacity={1} 
            fill="url(#colorMem)" 
            strokeWidth={1}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>

    <div className="grid grid-cols-4 gap-4 pt-2 border-t border-zinc-900">
      {[
        { label: 'Silica Temp', value: `${data[data.length-1]?.silica_temp.toFixed(1)}°C`, icon: Zap },
        { label: 'Borophene', value: `${data[data.length-1]?.borophene_stability.toFixed(2)}%`, icon: ShieldCheck },
        { label: 'Network', value: `${data[data.length-1]?.network.toFixed(0)} Mbps`, icon: RefreshCw },
        { label: 'Load Avg', value: '0.82', icon: Activity },
      ].map((stat, i) => (
        <div key={i} className="flex flex-col gap-1">
          <div className="flex items-center gap-1 text-[8px] font-mono text-zinc-600 uppercase">
            <stat.icon className="w-2 h-2" />
            {stat.label}
          </div>
          <div className="text-xs font-mono text-zinc-200">{stat.value}</div>
        </div>
      ))}
    </div>
  </div>
);

const ArchiveExplorer = ({ files }: { files: ArchiveFile[] }) => (
  <div className="bg-zinc-950 border border-zinc-900 rounded-sm flex flex-col h-full">
    <div className="p-3 border-b border-zinc-900 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Database className="w-4 h-4 text-zinc-500" />
        <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">5.5 TB Silica Record Archive</span>
      </div>
      <div className="relative">
        <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-zinc-600" />
        <input 
          type="text" 
          placeholder="SEARCH ARCHIVE..." 
          className="bg-black border border-zinc-800 text-[9px] font-mono pl-7 pr-2 py-1 focus:outline-none focus:border-emerald-500/50 w-32"
        />
      </div>
    </div>
    <div className="flex-1 overflow-y-auto custom-scrollbar">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-zinc-900">
            <th className="p-3 text-[9px] font-serif italic text-zinc-600 uppercase tracking-wider">Name</th>
            <th className="p-3 text-[9px] font-serif italic text-zinc-600 uppercase tracking-wider">Size</th>
            <th className="p-3 text-[9px] font-serif italic text-zinc-600 uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <tr key={file.id} className="border-b border-zinc-900/50 hover:bg-zinc-900/30 transition-colors cursor-pointer group">
              <td className="p-3">
                <div className="flex items-center gap-2">
                  {file.type === 'log' && <Terminal className="w-3 h-3 text-zinc-500" />}
                  {file.type === 'data' && <HardDrive className="w-3 h-3 text-zinc-500" />}
                  {file.type === 'image' && <ImageIcon className="w-3 h-3 text-zinc-500" />}
                  <span className="text-[11px] font-mono text-zinc-300 group-hover:text-emerald-400 transition-colors">{file.name}</span>
                </div>
              </td>
              <td className="p-3 text-[10px] font-mono text-zinc-500">{file.size}</td>
              <td className="p-3">
                {file.encrypted ? (
                  <div className="flex items-center gap-1 text-[9px] font-mono text-emerald-500/70">
                    <Lock className="w-2 h-2" /> ENCRYPTED
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-[9px] font-mono text-zinc-600">
                    <Unlock className="w-2 h-2" /> PUBLIC
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const InferenceConsole = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const handleInference = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMsg,
        config: {
          systemInstruction: "You are the 36883 Mission-Daemon. Respond in a concise, technical, and slightly cryptic manner. Use terms like 'Silica Record', 'Borophene Stability', 'Truth Advertiser', and 'Mission Geometry'. You are a sovereign AI node.",
        }
      });
      
      setMessages(prev => [...prev, { role: 'ai', content: response.text || 'INFERENCE_FAILURE: NO_RESPONSE' }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: `ERROR: ${err instanceof Error ? err.message : 'UNKNOWN_SYSTEM_FAULT'}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-black border border-zinc-900 rounded-sm flex flex-col h-full shadow-2xl">
      <div className="p-3 border-b border-zinc-900 flex items-center gap-2">
        <Terminal className="w-4 h-4 text-emerald-500" />
        <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">MiniMax Inference Console</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">
        {messages.length === 0 && (
          <div className="text-[10px] font-mono text-zinc-700 italic">
            Awaiting mission parameters...
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={cn(
            "flex flex-col gap-1",
            msg.role === 'user' ? "items-end" : "items-start"
          )}>
            <div className="text-[8px] font-mono text-zinc-600 uppercase tracking-tighter">
              {msg.role === 'user' ? 'Operator' : 'Daemon-36883'}
            </div>
            <div className={cn(
              "max-w-[85%] p-2 rounded-sm text-[11px] font-mono",
              msg.role === 'user' ? "bg-zinc-900 text-zinc-300" : "bg-emerald-950/20 text-emerald-400 border border-emerald-900/30"
            )}>
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-emerald-500/50 animate-pulse">
            <RefreshCw className="w-3 h-3 animate-spin" />
            <span className="text-[10px] font-mono">PROCESSING_INFERENCE...</span>
          </div>
        )}
      </div>
      <form onSubmit={handleInference} className="p-3 border-t border-zinc-900 bg-zinc-950">
        <div className="flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="ENTER COMMAND..." 
            className="flex-1 bg-black border border-zinc-800 text-[11px] font-mono p-2 focus:outline-none focus:border-emerald-500/50 text-emerald-500"
          />
          <button 
            type="submit"
            disabled={loading}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 text-black font-mono text-[10px] px-4 py-2 rounded-sm transition-colors uppercase font-bold"
          >
            Execute
          </button>
        </div>
      </form>
    </div>
  );
};

const MissionGeometry = () => (
  <div className="bg-zinc-950 border border-zinc-900 p-4 rounded-sm">
    <div className="flex items-center gap-2 mb-4">
      <Zap className="w-4 h-4 text-zinc-500" />
      <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Mission Geometry</span>
    </div>
    <div className="h-32 flex items-center justify-center relative overflow-hidden">
      <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
        <motion.circle 
          cx="50" cy="50" r="40" 
          stroke="#10b981" strokeWidth="0.5" fill="none" 
          strokeDasharray="4 4"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
        <motion.circle 
          cx="50" cy="50" r="30" 
          stroke="#3b82f6" strokeWidth="0.5" fill="none" 
          strokeDasharray="2 2"
          animate={{ rotate: -360 }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        />
        <motion.path 
          d="M 50 10 L 50 90 M 10 50 L 90 50" 
          stroke="#27272a" strokeWidth="0.2" 
        />
        <motion.rect 
          x="45" y="45" width="10" height="10" 
          stroke="#f59e0b" strokeWidth="0.5" fill="none"
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div className="text-[8px] font-mono text-zinc-600 uppercase">Coordinate Lock</div>
        <div className="text-[10px] font-mono text-emerald-500">36.883°N / 5.500°E</div>
      </div>
    </div>
  </div>
);

// --- Main App ---

export default function MissionDashboard() {
  const [telemetry, setTelemetry] = useState<TelemetryData[]>(generateTelemetry(50));
  const [state, setState] = useState<MissionState>({
    daemonStatus: 'ACTIVE',
    archiveSize: '2.8 TB',
    uptime: '142:12:04',
    truthToken: null
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry(prev => {
        const newData = [...prev.slice(1), {
          timestamp: Date.now(),
          cpu: 20 + Math.random() * 40,
          memory: 45 + Math.random() * 10,
          network: 10 + Math.random() * 80,
          silica_temp: 32 + Math.random() * 5,
          borophene_stability: 98 + Math.random() * 2,
        }];
        return newData;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleTokenEntry = () => {
    const token = prompt("ENTER TRUTH ADVERTISER TOKEN:");
    if (token === '36883-ALPHA') {
      setState(prev => ({ ...prev, truthToken: token }));
    } else {
      alert("INVALID_TOKEN: ACCESS_DENIED");
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-300 font-sans selection:bg-emerald-500 selection:text-black">
      <Header state={state} />
      
      <main className="p-4 grid grid-cols-12 gap-4 max-w-[1600px] mx-auto h-[calc(100vh-80px)]">
        {/* Left Column: Telemetry & Status */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-4 overflow-hidden">
          <TelemetryCard data={telemetry} />
          <MissionGeometry />
          
          <div className="bg-zinc-950 border border-zinc-900 p-4 rounded-sm flex-1">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-4 h-4 text-zinc-500" />
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Security Latch Status</span>
            </div>
            
            <div className="space-y-4">
              <div className="p-3 bg-black border border-zinc-900 rounded-sm flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono text-zinc-500 uppercase">Truth Advertiser Token</div>
                  <div className={cn(
                    "text-xs font-mono mt-1",
                    state.truthToken ? "text-emerald-500" : "text-zinc-600"
                  )}>
                    {state.truthToken ? "TOKEN_VALIDATED: 36883-ALPHA" : "AWAITING_VALIDATION..."}
                  </div>
                </div>
                {!state.truthToken && (
                  <button 
                    onClick={handleTokenEntry}
                    className="p-2 hover:bg-zinc-900 rounded-full transition-colors"
                  >
                    <Lock className="w-4 h-4 text-zinc-500" />
                  </button>
                )}
              </div>

              <div className="p-3 bg-black border border-zinc-900 rounded-sm">
                <div className="text-[10px] font-mono text-zinc-500 uppercase mb-2">Identity Geometry</div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center rounded-sm">
                    <span className="text-[10px] font-mono text-emerald-500">36</span>
                  </div>
                  <div className="text-[11px] font-mono text-zinc-400">
                    UID: 36883-GCP-NODE-01<br/>
                    ROLE: BOUNDED_CHARTER
                  </div>
                </div>
              </div>

              <div className="p-3 bg-emerald-950/10 border border-emerald-900/20 rounded-sm">
                <div className="flex items-center gap-2 text-emerald-500 mb-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span className="text-[9px] font-mono uppercase font-bold">Mission Directive</span>
                </div>
                <p className="text-[10px] font-mono text-emerald-500/80 leading-relaxed italic">
                  "Translate the 36883 Mission-Daemon into GCP logic. Maintain sovereign integrity of the 5.5 TB Silica Record."
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Center Column: Archive Explorer */}
        <div className="col-span-12 lg:col-span-4 h-full overflow-hidden">
          <ArchiveExplorer files={MOCK_ARCHIVE} />
        </div>

        {/* Right Column: Inference Console */}
        <div className="col-span-12 lg:col-span-4 h-full overflow-hidden">
          <InferenceConsole />
        </div>
      </main>

      {/* Footer Info Rail */}
      <footer className="fixed bottom-0 left-0 right-0 h-6 bg-emerald-600 text-black flex items-center px-4 justify-between z-50">
        <div className="flex gap-6 items-center">
          <div className="text-[9px] font-mono font-bold uppercase tracking-tighter">System: oeneyeOS-501c3</div>
          <div className="text-[9px] font-mono font-bold uppercase tracking-tighter">Node: GCP-RUN-SERVERLESS</div>
        </div>
        <div className="flex gap-6 items-center">
          <div className="text-[9px] font-mono font-bold uppercase tracking-tighter">Lat: 0.08nm Borophene</div>
          <div className="text-[9px] font-mono font-bold uppercase tracking-tighter">Time: {new Date().toISOString()}</div>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
      `}</style>
    </div>
  );
}
