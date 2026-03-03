import { useState, useEffect, useRef } from 'react';
import './index.css';

const BACKEND_URL = 'http://localhost:3000';

function App() {
  const [activeTab, setActiveTab] = useState('aks');
  const [environment, setEnvironment] = useState('SVTAZ1');
  const [cluster, setCluster] = useState('CDAS');
  const [terminalOutput, setTerminalOutput] = useState('Initializing Azure Toolkit...\n');
  const [isCommandRunning, setIsCommandRunning] = useState(false);
  const terminalRef = useRef(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalOutput]);

  const appendToTerminal = (text) => {
    setTerminalOutput((prev) => prev + `\n> ${text}`);
  };

  const handleLogin = async () => {
    setIsCommandRunning(true);
    appendToTerminal(`[SYS] Initiating auth for ${environment} ${cluster}...`);
    try {
      const res = await fetch(`${BACKEND_URL}/api/az/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ environment, cluster })
      });
      const data = await res.json();
      appendToTerminal(data.message || 'Login success');
    } catch (e) {
      appendToTerminal(`[ERR] Login failed: ${e.message}`);
    } finally {
      setIsCommandRunning(false);
    }
  };

  const handleAksAction = async (actionEndpoint) => {
    setIsCommandRunning(true);
    appendToTerminal(`[SYS] Executing AKS Action...`);
    try {
      const res = await fetch(`${BACKEND_URL}${actionEndpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ namespace: 'default', pod: 'example-pod' })
      });
      const data = await res.json();
      appendToTerminal(data.output || 'Command executed successfully.');
    } catch (e) {
      appendToTerminal(`[ERR] Failed to execute AKS command: ${e.message}`);
    } finally {
      setIsCommandRunning(false);
    }
  };

  const handleLaunch = async (urlName, url) => {
    appendToTerminal(`[SYS] Launching ${urlName}...`);
    try {
      await fetch(`${BACKEND_URL}/api/launch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
    } catch (e) {
      appendToTerminal(`[ERR] Failed to launch: ${e.message}`);
    }
  };

  return (
    <div className="flex h-screen w-full relative">
      <div className="bg-glow"></div>

      {/* Sidebar */}
      <div className="w-72 h-full glass-panel z-10 flex flex-col p-6 rounded-r-2xl border-l-0">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/30">
            AZ
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
            Azure Toolkit
          </h1>
        </div>

        <div className="flex flex-col gap-2 font-medium">
          <button
            onClick={() => setActiveTab('aks')}
            className={`text-left px-4 py-3 rounded-xl transition-all ${activeTab === 'aks' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'hover:bg-white/5 text-slate-300'}`}
          >
            Kubernetes (AKS)
          </button>
          <button
            onClick={() => setActiveTab('kv')}
            className={`text-left px-4 py-3 rounded-xl transition-all ${activeTab === 'kv' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'hover:bg-white/5 text-slate-300'}`}
          >
            Azure Key Vault
          </button>
          <button
            onClick={() => setActiveTab('portals')}
            className={`text-left px-4 py-3 rounded-xl transition-all ${activeTab === 'portals' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'hover:bg-white/5 text-slate-300'}`}
          >
            Web Portals
          </button>
          <button
            onClick={() => setActiveTab('rdp')}
            className={`text-left px-4 py-3 rounded-xl transition-all ${activeTab === 'rdp' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'hover:bg-white/5 text-slate-300'}`}
          >
            PG RDP Access
          </button>
        </div>

        <div className="mt-auto pt-6 border-t border-white/10">
          <div className="text-xs text-slate-400 uppercase tracking-widest mb-3 font-semibold">Active Profile</div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600"></div>
            <div className="text-sm font-medium text-slate-200">Session Active</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col p-8 z-10 relative h-full">

        {/* Top Bar - Environment Selectors */}
        <div className="flex gap-4 mb-8">
          <select
            className="glass-button px-4 py-2 rounded-lg text-white outline-none cursor-pointer appearance-none min-w-[140px]"
            value={environment}
            onChange={(e) => setEnvironment(e.target.value)}
          >
            <option value="SVTAZ1" className="bg-slate-800">SVTAZ1</option>
            <option value="PRODAZ1" className="bg-slate-800">PRODAZ1</option>
            <option value="SVTAZ2" className="bg-slate-800">SVTAZ2</option>
            <option value="PRODAZ2" className="bg-slate-800">PRODAZ2</option>
          </select>

          <select
            className="glass-button px-4 py-2 rounded-lg text-white outline-none cursor-pointer appearance-none min-w-[140px]"
            value={cluster}
            onChange={(e) => setCluster(e.target.value)}
          >
            <option value="CDAS" className="bg-slate-800">CDAS Cluster</option>
            <option value="DRM" className="bg-slate-800">DRM Cluster</option>
          </select>

          <button
            onClick={handleLogin}
            disabled={isCommandRunning}
            className="ml-auto bg-blue-600 hover:bg-blue-500 text-white font-medium px-6 py-2 rounded-lg transition-all shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:shadow-[0_0_25px_rgba(59,130,246,0.6)] disabled:opacity-50"
          >
            {isCommandRunning ? "Authenticating..." : "Authenticate"}
          </button>
        </div>

        {/* Action Area based on Tab */}
        <div className="flex-1 overflow-y-auto mb-6">
          {activeTab === 'aks' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Action Cards */}
              <div className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-transform cursor-pointer" onClick={() => handleAksAction('/api/aks/namespaces')}>
                <h3 className="text-lg font-semibold text-white mb-2">List Namespaces</h3>
                <p className="text-sm text-slate-400">View all active namespaces in the currently selected AKS cluster.</p>
              </div>
              <div className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-transform cursor-pointer" onClick={() => handleAksAction('/api/aks/pods')}>
                <h3 className="text-lg font-semibold text-white mb-2">List Pods</h3>
                <p className="text-sm text-slate-400">View all deployed pods across the default namespace.</p>
              </div>
              <div className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-transform cursor-pointer" onClick={() => handleAksAction('/api/aks/logs')}>
                <h3 className="text-lg font-semibold text-white mb-2">Fetch Logs</h3>
                <p className="text-sm text-slate-400">Retrieve the last 50 lines of logs for a target pod.</p>
              </div>
              <div className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-transform cursor-pointer opacity-50">
                <h3 className="text-lg font-semibold text-white mb-2 tracking-wide">Interactive Shell</h3>
                <p className="text-sm text-slate-400">Bash into a selected pod. (Requires Local Terminal)</p>
              </div>
            </div>
          )}

          {activeTab === 'portals' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-transform cursor-pointer"
                onClick={() => handleLaunch('CDAS Launchpad', 'https://prdaz2-dfods.cdasl3.prd.solutions.iqvia.com/launchpad')}>
                <h3 className="text-lg font-semibold text-white mb-2">CDAS Launchpad</h3>
                <p className="text-sm text-blue-400 font-medium">Production Environment</p>
              </div>
              <div className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-transform cursor-pointer"
                onClick={() => handleLaunch('Azure Portal', 'https://portal.azure.com')}>
                <h3 className="text-lg font-semibold text-white mb-2">Azure Portal</h3>
                <p className="text-sm text-blue-400 font-medium">Global Access</p>
              </div>
              <div className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-transform cursor-pointer"
                onClick={() => handleLaunch('Snowflake Console', 'https://iqviaidporg-cdas_dfods_prd.snowflakecomputing.com/console')}>
                <h3 className="text-lg font-semibold text-white mb-2">Snowflake Portal</h3>
                <p className="text-sm text-blue-400 font-medium">Data Warehouse</p>
              </div>
            </div>
          )}

          {/* Placeholder for others */}
          {(activeTab === 'kv' || activeTab === 'rdp') && (
            <div className="flex items-center justify-center h-full">
              <div className="text-slate-400 text-lg flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-600 animate-spin-slow"></div>
                Module under construction. Connect backend APIs here.
              </div>
            </div>
          )}
        </div>

        {/* Terminal Section */}
        <div className="h-64 terminal-output shrink-0 flex flex-col">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 sticky top-0 bg-black/50 py-1">Console Output</div>
          <pre ref={terminalRef} className="whitespace-pre-wrap flex-1 text-sm">{terminalOutput}</pre>
        </div>
      </div>
    </div>
  );
}

export default App;
