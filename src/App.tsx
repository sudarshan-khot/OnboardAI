import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Mic, 
  ShieldCheck, 
  BrainCircuit, 
  Activity, 
  MessageSquare, 
  FileText, 
  AlertCircle,
  CheckCircle2,
  Cpu,
  RefreshCcw,
  TrendingDown,
  TrendingUp,
  X
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { processAgentTurn } from './geminiService';
import { OnboardingStatus, AgentMessage, VerificationState } from './types';

// System Simulation Data
const SERVICES = [
  { name: 'Faster-Whisper', status: 'optimal', latency: '42ms' },
  { name: 'Mediapipe-3D', status: 'active', latency: '12ms' },
  { name: 'YOLOv12-Liveness', status: 'active', latency: '8ms' },
  { name: 'Drools-Engine', status: 'standby', latency: '1ms' },
];

export default function App() {
  const [status, setStatus] = useState<OnboardingStatus>('idle');
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [verification, setVerification] = useState<VerificationState>({
    identity: 'pending',
    liveness: 'pending',
    income: 'pending',
  });
  const [activeNode, setActiveNode] = useState<'verification' | 'reasoning' | 'compliance'>('verification');
  const [isTyping, setIsTyping] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [propensity, setPropensity] = useState(72); // Simulated risk score

  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const startOnboarding = async () => {
    setStatus('calling');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setTimeout(() => {
        setStatus('active');
        handleAgentAction(`Hello, I am OnboardAI. I will guide you through your loan application today. To begin, could you please confirm your full name and the approximate amount you'd like to borrow?`);
      }, 1500);
    } catch (err) {
      console.error("Camera error:", err);
      alert("Please allow camera access for the demo.");
      setStatus('idle');
    }
  };

  const handleAgentAction = async (welcomeMessage?: string) => {
    if (welcomeMessage) {
      setMessages([{ role: 'agent', content: welcomeMessage, timestamp: new Date(), node: 'verification' }]);
      return;
    }

    if (!userInput.trim() || isTyping) return;

    const userMsg: AgentMessage = { role: 'user', content: userInput, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setUserInput('');
    setIsTyping(true);

    try {
      const result = await processAgentTurn(userInput, messages);
      
      setIsTyping(false);
      const agentMsg: AgentMessage = { 
        role: 'agent', 
        content: result.message, 
        timestamp: new Date(),
        node: result.node
      };
      setMessages(prev => [...prev, agentMsg]);
      setActiveNode(result.node);

      if (result.statusUpdate) {
        setVerification(prev => ({ ...prev, ...result.statusUpdate }));
        // Simulate risk score fluctuations based on agent findings
        setPropensity(prev => Math.max(30, Math.min(95, prev + (result.node === 'reasoning' ? -15 : 5))));
      }

      if (result.isCompleted) {
        setStatus('completed');
        setSummary(result.finalSummary);
      }
    } catch (err) {
      console.error(err);
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E0E0E6] font-sans selection:bg-orange-500/30 overflow-hidden flex flex-col">
      {/* Top Header Rail */}
      <header className="h-14 border-b border-white/5 px-6 flex items-center justify-between bg-[#0A0A0B]/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold tracking-tight text-lg">ONBOARD<span className="text-orange-500">AI</span> <span className="text-[10px] font-mono opacity-50 ml-2 px-1.5 py-0.5 border border-white/10 rounded">v0.8.2-HACK</span></span>
        </div>
        
        <div className="flex gap-4 items-center">
          <div className="flex -space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-6 h-6 rounded-full border-2 border-[#0A0A0B] bg-zinc-800 flex items-center justify-center text-[10px] font-bold">
                {String.fromCharCode(64 + i)}
              </div>
            ))}
          </div>
          <div className="h-4 w-px bg-white/10 mx-2" />
          <div className="flex items-center gap-2 text-xs font-mono">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="opacity-60 whitespace-nowrap">HARDWARE-AWARE STACK ACTIVE</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Senses & Microservices */}
        <aside className="w-72 border-r border-white/5 bg-[#0F0F12] flex flex-col p-4 gap-6 hidden lg:flex">
          <section>
            <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-4 flex items-center gap-2">
              <Cpu className="w-3 h-3 text-orange-500" />
              Perception Layer
            </h3>
            <div className="space-y-3">
              {SERVICES.map(s => (
                <div key={s.name} className="p-3 rounded-lg border border-white/5 bg-white/[0.02] flex flex-col gap-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium">{s.name}</span>
                    <span className={`text-[8px] uppercase px-1 rounded ${s.status === 'optimal' ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'}`}>
                      {s.status}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500 flex justify-between">
                    <span>Latency:</span>
                    <span className="text-white/80">{s.latency}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-4 flex items-center gap-2">
              <Activity className="w-3 h-3 text-cyan-500" />
              Real-time Propensity
            </h3>
            <div className="p-4 rounded-xl bg-gradient-to-br from-zinc-900 to-black border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2">
                {propensity > 70 ? <TrendingUp className="w-4 h-4 text-green-500" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
              </div>
              <div className="text-3xl font-mono font-bold">{propensity}%</div>
              <div className="text-[10px] text-zinc-500 mt-1 uppercase tracking-tighter">Loan Eligibility Confidence</div>
              <div className="mt-3 h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: '50%' }}
                  animate={{ width: `${propensity}%` }}
                  className={`h-full ${propensity > 70 ? 'bg-green-500' : propensity > 50 ? 'bg-orange-500' : 'bg-red-500'}`}
                />
              </div>
            </div>
          </section>

          <section className="mt-auto">
            <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20 text-xs text-orange-200">
              <p className="flex items-center gap-2 font-bold mb-1">
                <AlertCircle className="w-3 h-3" />
                PII Masking Active
              </p>
              <p className="opacity-70 leading-relaxed text-[10px]">
                Presidio engine is redacting social IDs and residential metadata in real-time.
              </p>
            </div>
          </section>
        </aside>

        {/* Center: Stage */}
        <div className="flex-1 relative bg-black flex flex-col">
          {status === 'idle' ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
              <div className="relative mb-8">
                <div className="absolute inset-0 blur-3xl bg-orange-500/20 rounded-full" />
                <div className="w-24 h-24 rounded-3xl border border-white/10 bg-zinc-900 flex items-center justify-center relative">
                  <Camera className="w-10 h-10 text-orange-500" />
                </div>
              </div>
              <h2 className="text-3xl font-bold mb-4">Start Video Onboarding</h2>
              <p className="text-zinc-400 max-w-md mx-auto mb-8 leading-relaxed">
                Connect with our Agentic AI to verify your identity and finalize your loan application in minutes.
              </p>
              <button 
                onClick={startOnboarding}
                className="px-8 py-4 rounded-full bg-orange-500 hover:bg-orange-600 font-bold transition-all shadow-xl shadow-orange-500/20 flex items-center gap-3"
              >
                Launch Secure Session
                <Activity className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              {/* Video Feed */}
              <div className="relative flex-1 bg-zinc-900 overflow-hidden">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  muted 
                  playsInline 
                  className="w-full h-full object-cover grayscale opacity-60"
                />
                
                {/* Simulated Overlays */}
                <div className="absolute inset-0 pointer-events-none p-12">
                   <div className="w-full h-full border border-white/10 rounded-2xl relative">
                      <div className="absolute top-4 left-4 flex gap-2">
                        <span className="px-2 py-1 bg-white/10 backdrop-blur rounded text-[10px] font-mono border border-white/20">ISO: 400</span>
                        <span className="px-2 py-1 bg-white/10 backdrop-blur rounded text-[10px] font-mono border border-white/20">FR: 60FPS</span>
                        <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-[10px] font-mono border border-green-500/30">STREAM LINKED</span>
                      </div>
                      
                      {/* Face Landmark Box */}
                      <motion.div 
                        animate={{ 
                          scale: [1, 1.02, 1],
                          opacity: [0.3, 0.5, 0.3]
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-80 border-2 border-orange-500/30 rounded-[100px] flex items-center justify-center"
                      >
                        <div className="absolute top-0 w-8 h-2 bg-orange-500 rounded-full -mt-1 shadow-glow" />
                        <div className="absolute bottom-0 w-8 h-2 bg-orange-500 rounded-full -mb-1 shadow-glow" />
                        <span className="text-[10px] text-orange-500 font-mono tracking-widest mt-4">FACE ANCHOR</span>
                      </motion.div>

                      {/* Landmarks */}
                      <div className="absolute inset-0 grid grid-cols-12 grid-rows-12 opacity-10 pointer-events-none">
                         {Array.from({ length: 144 }).map((_, i) => (
                           <div key={i} className="border-t border-l border-white/10 h-full w-full" />
                         ))}
                      </div>
                   </div>
                </div>

                {/* Progress Node Bar */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-6">
                  <div className="p-3 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl flex items-center justify-between shadow-2xl">
                    <NodeStatus id="verification" label="Node 1: Verification" active={activeNode === 'verification'} completed={activeNode !== 'verification' && status === 'active'} />
                    <div className="h-px flex-1 bg-white/10 mx-4" />
                    <NodeStatus id="reasoning" label="Node 2: Fidelity" active={activeNode === 'reasoning'} completed={status === 'completed'} />
                    <div className="h-px flex-1 bg-white/10 mx-4" />
                    <NodeStatus id="compliance" label="Node 3: Compliance" active={activeNode === 'compliance'} completed={status === 'completed'} />
                  </div>
                </div>
              </div>

              {/* Chat Interface Layer */}
              <div className="h-2/5 border-t border-white/5 flex flex-col bg-[#0F0F12]">
                <div className="flex-1 overflow-y-auto p-6 space-y-4" ref={scrollRef}>
                  <AnimatePresence>
                    {messages.map((m, i) => (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={i} 
                        className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                          m.role === 'user' 
                          ? 'bg-orange-500 text-white rounded-br-none' 
                          : 'bg-white/[0.03] border border-white/5 rounded-bl-none text-zinc-100'
                        }`}>
                          {m.content}
                          <div className={`mt-1 text-[10px] opacity-40 uppercase tracking-tighter ${m.role === 'user' ? 'text-white' : 'text-zinc-500'}`}>
                            {m.role === 'user' ? 'Biometric Input' : `Agentic Reasoning (H: ${m.node})`}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                    {isTyping && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 flex gap-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce" />
                          <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce [animation-delay:0.2s]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce [animation-delay:0.4s]" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="p-4 border-t border-white/5 bg-black/40">
                  <div className="max-w-4xl mx-auto flex gap-3">
                    <input 
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAgentAction()}
                      placeholder="Speak to OnboardAI or type..."
                      className="flex-1 bg-white/[0.02] border border-white/5 rounded-full px-6 py-3 text-sm focus:outline-none focus:border-orange-500/50 transition-all font-mono"
                    />
                    <button 
                      onClick={() => handleAgentAction()}
                      className="w-12 h-12 rounded-full bg-zinc-800 hover:bg-orange-500 flex items-center justify-center transition-all group"
                    >
                      <Mic className="w-5 h-5 group-hover:scale-110" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Verification Status */}
        <aside className="w-80 border-l border-white/5 bg-[#0F0F12] p-6 hidden xl:flex flex-col gap-8">
           <section>
             <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-4 flex items-center gap-2">
               <FileText className="w-3 h-3 text-white" />
               Entity Integrity
             </h3>
             <div className="space-y-4">
               <VerificationItem label="Visual Liveness" status={verification.liveness} description="Heartbeat & blink frequency" />
               <VerificationItem label="ID Consistency" status={verification.identity} description="Face vs Aadhaar/ID database" />
               <VerificationItem label="Income Validity" status={verification.income} description="Credit bureau match" />
             </div>
           </section>

           <section>
             <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-4 flex items-center gap-2">
               <Activity className="w-3 h-3 text-cyan-500" />
               Network Pulse
             </h3>
             <div className="p-4 rounded-lg bg-black/40 border border-white/5 flex flex-col gap-3">
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="opacity-50 uppercase">WebRTC Latency</span>
                  <span className={propensity > 50 ? 'text-green-500' : 'text-orange-500'}>12ms / Stable</span>
                </div>
                <div className="h-12 w-full flex items-end gap-1 overflow-hidden">
                   {Array.from({ length: 40 }).map((_, i) => (
                     <motion.div 
                       key={i}
                       initial={{ height: '20%' }}
                       animate={{ height: `${20 + Math.random() * 60}%` }}
                       transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse', delay: i * 0.05 }}
                       className="w-full bg-cyan-500/30 rounded-t-sm"
                     />
                   ))}
                </div>
             </div>
           </section>
        </aside>
      </main>

      {/* Completion Modal / Summary */}
      <AnimatePresence>
        {status === 'completed' && summary && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl p-6 flex items-center justify-center"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-[#151619] border border-white/10 rounded-3xl max-w-2xl w-full p-8 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-orange-500 shadow-glow" />
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-3xl font-bold flex items-center gap-3">
                    <CheckCircle2 className="w-8 h-8 text-green-500" />
                    Decision Summary
                  </h2>
                  <p className="text-zinc-500 text-sm mt-1 uppercase tracking-tighter">Explainable AI (XAI) Audit Report</p>
                </div>
                <button 
                  onClick={() => setStatus('idle')}
                  className="p-2 rounded-full hover:bg-white/5 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="prose prose-invert prose-orange max-w-none text-zinc-300">
                <ReactMarkdown>{summary}</ReactMarkdown>
              </div>

              <div className="mt-12 flex gap-4">
                <button className="flex-1 py-4 rounded-xl bg-orange-500 font-bold hover:bg-orange-600 transition-all">
                  Sign Electronic Offer
                </button>
                <button onClick={() => window.print()} className="px-6 py-4 rounded-xl border border-white/10 font-bold hover:bg-white/5 transition-all flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Save PDF
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{ __html: `
        .shadow-glow { box-shadow: 0 0 15px rgba(249, 115, 22, 0.4); }
        .prose h1, .prose h2, .prose h3 { font-family: 'JetBrains Mono', monospace; font-weight: 800; text-transform: uppercase; color: #F97316; margin-top: 1.5rem; margin-bottom: 0.5rem; }
        .prose p { margin-bottom: 1rem; line-height: 1.6; }
        .prose ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 1rem; }
        .prose li { margin-bottom: 0.5rem; }
      `}} />
    </div>
  );
}

function NodeStatus({ label, id, active, completed }: { label: string, id: string, active: boolean, completed: boolean }) {
  return (
    <div className={`flex items-center gap-3 transition-all duration-500 ${active ? 'opacity-100' : completed ? 'opacity-40' : 'opacity-20'}`}>
      <div className={`w-3 h-3 rounded-full border-2 ${
        active 
        ? 'border-orange-500 bg-orange-500 animate-pulse' 
        : completed ? 'border-green-500 bg-green-500' : 'border-zinc-700'
      }`} />
      <span className="text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">{label}</span>
    </div>
  );
}

function VerificationItem({ label, status, description }: { label: string, status: string, description: string }) {
  const getIcon = () => {
    switch (status) {
      case 'verified': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'discrepancy': return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case 'failed': return <X className="w-4 h-4 text-red-500" />;
      default: return <RefreshCcw className="w-4 h-4 text-zinc-600 animate-spin" />;
    }
  };

  return (
    <div className="flex items-start gap-4 p-3 rounded-xl hover:bg-white/[0.02] transition-colors border border-transparent hover:border-white/5 group">
      <div className="mt-1">{getIcon()}</div>
      <div>
        <div className="text-xs font-bold">{label}</div>
        <div className="text-[10px] text-zinc-500 group-hover:text-zinc-400 transition-colors uppercase tracking-tighter mt-0.5">{status}</div>
        <div className="text-[9px] text-zinc-600 mt-1">{description}</div>
      </div>
    </div>
  );
}
