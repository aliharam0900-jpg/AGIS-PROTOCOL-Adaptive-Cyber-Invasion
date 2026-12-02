import React, { useState } from 'react';
import {
  Share2,
  Copy,
  Check,
  X,
  Globe,
  Bot,
  FlaskConical,
  Download,
  ExternalLink,
} from 'lucide-react';
import { AIStepResponse } from '../types/game';

interface PublicShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  autoPilot: boolean;
  onToggleAutoPilot: () => void;
  onOpenLab: () => void;
  aiTelemetry: AIStepResponse;
  sectorName: string;
}

const DEFAULT_PUBLIC_URL =
  'https://ais-pre-ydslxtouoiii3twht2dsmi-68727741259.asia-northeast1.run.app';

export const PublicShareModal: React.FC<PublicShareModalProps> = ({
  isOpen,
  onClose,
  autoPilot,
  onToggleAutoPilot,
  onOpenLab,
  aiTelemetry,
  sectorName,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const baseOrigin =
    typeof window !== 'undefined' &&
    window.location.origin &&
    !window.location.origin.includes('localhost')
      ? window.location.origin.replace('ais-dev-', 'ais-pre-')
      : DEFAULT_PUBLIC_URL;

  const shareLinks = [
    {
      id: 'interactive',
      title: 'Public Playable 3D Game Link',
      subtitle: 'Anyone with this link can play the 3D simulation for free without signing in.',
      url: `${baseOrigin}/?view=public`,
      badge: 'Interactive 3D',
    },
    {
      id: 'showcase',
      title: 'Public Hands-Free Spectator Showcase Link',
      subtitle:
        'Launches directly into autonomous AI Operative vs. Hunter Node 3D pursuit with live telemetry.',
      url: `${baseOrigin}/?mode=showcase`,
      badge: 'Auto-Pilot Demo',
    },
    {
      id: 'examiner',
      title: 'Public Instructor / AI Lab Grading Link',
      subtitle:
        'Opens directly to the Search Benchmark, D3.js Search Expansion Visualizer, and KNN Confusion Matrix.',
      url: `${baseOrigin}/?mode=lab`,
      badge: 'Examiner View',
    },
  ];

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedKey(id);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === id ? null : prev));
    }, 2200);
  };

  const handleDownloadStandaloneHtml = () => {
    const { comparison, overmind } = aiTelemetry;
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>AEGIS PROTOCOL — Public Shareable AI Lab Showcase</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #090a10;
    color: #f1f5f9;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    line-height: 1.6;
    padding: 28px;
  }
  .container { max-width: 1040px; margin: 0 auto; }
  header {
    border-bottom: 1px solid #262b42;
    padding-bottom: 18px;
    margin-bottom: 24px;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  h1 { font-size: 24px; color: #00ffff; letter-spacing: 1px; }
  .subtitle { font-size: 13px; color: #94a3b8; }
  .btn {
    display: inline-block;
    background: #00ffff;
    color: #090a10;
    font-weight: 700;
    font-size: 13px;
    padding: 10px 18px;
    border-radius: 8px;
    text-decoration: none;
  }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 18px; margin-bottom: 24px; }
  .card {
    background: #121521;
    border: 1px solid #262b42;
    border-radius: 10px;
    padding: 18px;
  }
  .card h2 { font-size: 15px; color: #38bdf8; margin-bottom: 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; }
  th, td { padding: 9px 10px; border-bottom: 1px solid #1e2336; text-align: left; }
  th { color: #94a3b8; font-weight: 600; }
  .mono { font-family: monospace; font-variant-numeric: tabular-nums; }
</style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>AEGIS PROTOCOL: Adaptive Cyber Evasion</h1>
        <div class="subtitle">Autonomous Drone Pursuit &amp; Behavioral Profiling Simulator (Public Share Snapshot)</div>
      </div>
      <a class="btn" href="${baseOrigin}/?view=public" target="_blank" rel="noopener noreferrer">
        Launch Live 3D WebGL App
      </a>
    </header>

    <div class="grid">
      <div class="card">
        <h2>Live Overmind KNN Behavioral Profile</h2>
        <p><strong>Predicted Archetype:</strong> ${overmind.predictedClass} (${overmind.confidence}%)</p>
        <p><strong>Active A* Adaptation:</strong> ${overmind.adaptation.strategyName}</p>
        <p style="font-size:12px;color:#94a3b8;margin-top:6px;">${overmind.adaptation.description}</p>
      </div>
      <div class="card">
        <h2>Public Access Links</h2>
        <p style="font-size:13px;margin-bottom:6px;"><strong>Interactive 3D:</strong> <a style="color:#00ffff" href="${baseOrigin}/?view=public">${baseOrigin}/?view=public</a></p>
        <p style="font-size:13px;margin-bottom:6px;"><strong>Spectator Auto-Demo:</strong> <a style="color:#00ffff" href="${baseOrigin}/?mode=showcase">${baseOrigin}/?mode=showcase</a></p>
        <p style="font-size:13px;"><strong>Examiner AI Lab View:</strong> <a style="color:#00ffff" href="${baseOrigin}/?mode=lab">${baseOrigin}/?mode=lab</a></p>
      </div>
    </div>

    <div class="card">
      <h2>Search Algorithm Benchmark Snapshot (${sectorName})</h2>
      <table>
        <thead>
          <tr>
            <th>Search Algorithm</th>
            <th>Path Steps</th>
            <th>Weighted Cost</th>
            <th>Nodes Expanded</th>
            <th>Execution Time</th>
          </tr>
        </thead>
        <tbody class="mono">
          <tr>
            <td>${comparison.astar.algorithmLabel}</td>
            <td>${comparison.astar.pathSteps}</td>
            <td>${comparison.astar.pathCost}</td>
            <td>${comparison.astar.nodesExpandedCount}</td>
            <td>${comparison.astar.executionTimeMs} ms</td>
          </tr>
          <tr>
            <td>${comparison.bfs.algorithmLabel}</td>
            <td>${comparison.bfs.pathSteps}</td>
            <td>${comparison.bfs.pathCost}</td>
            <td>${comparison.bfs.nodesExpandedCount}</td>
            <td>${comparison.bfs.executionTimeMs} ms</td>
          </tr>
          <tr>
            <td>${comparison.gbfs.algorithmLabel}</td>
            <td>${comparison.gbfs.pathSteps}</td>
            <td>${comparison.gbfs.pathCost}</td>
            <td>${comparison.gbfs.nodesExpandedCount}</td>
            <td>${comparison.gbfs.executionTimeMs} ms</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AEGIS_PROTOCOL_Public_Share.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
      <div className="w-full max-w-2xl bg-[#121521] border border-[#2c324c] rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#0d0f18] border-b border-[#262b42]">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-100">
                Free Public View &amp; Shareable Showcase Links
              </h2>
              <p className="text-xs text-slate-400">
                Zero login required · Share directly with instructors, classmates, or evaluators
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-200 bg-[#181c2c] rounded-lg border border-[#282e45] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Instant Public Spectator Mode Banner */}
          <div className="p-4 bg-[#161b2c] border border-[#2b3352] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Bot className="w-4 h-4 text-cyan-400" />
                <span>Hands-Free Public Spectator Showcase (Auto-Operative)</span>
              </div>
              <p className="text-xs text-slate-400">
                Let an autonomous Operative navigate the 3D grid automatically while viewers watch live A*, BFS, GBFS, and Overmind KNN adaptations.
              </p>
            </div>

            <button
              onClick={() => {
                onToggleAutoPilot();
                onClose();
              }}
              className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                autoPilot
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                  : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
              }`}
            >
              {autoPilot ? 'Stop Spectator Auto-Pilot' : 'Start Spectator Auto-Pilot'}
            </button>
          </div>

          {/* Copyable Public URLs */}
          <div className="space-y-3">
            {shareLinks.map((item) => {
              const isCopied = copiedKey === item.id;
              return (
                <div
                  key={item.id}
                  className="p-3.5 bg-[#0d0f18] border border-[#23283b] rounded-lg space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-200">
                      {item.title}
                    </span>
                    <span className="text-xs text-cyan-400 font-mono">
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{item.subtitle}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      readOnly
                      value={item.url}
                      aria-label={item.title}
                      className="flex-1 px-3 py-1.5 text-xs font-mono text-slate-300 bg-[#141826] border border-[#262c42] rounded-md select-all"
                    />
                    <button
                      onClick={() => handleCopy(item.id, item.url)}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Export & Quick Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#23283b]">
            <button
              onClick={handleDownloadStandaloneHtml}
              className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-emerald-300 bg-[#112622] hover:bg-[#17352f] border border-emerald-800/60 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Portable HTML Share Card</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenLab();
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#1a1f33] hover:bg-[#252c45] border border-[#2e3654] rounded-lg transition-colors cursor-pointer"
              >
                <FlaskConical className="w-3.5 h-3.5 text-cyan-400" />
                <span>Open Public AI Lab View</span>
              </button>

              <a
                href={`${baseOrigin}/?view=public`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-cyan-300 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 rounded-lg transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Public Tab</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
