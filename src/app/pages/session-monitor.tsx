import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ArrowLeft,
  Download,
  Copy,
  CheckCircle2,
  Clock,
  User,
  Eye,
  Users,
  Calendar,
  RefreshCw,
  Activity,
  FileSpreadsheet,
  Wifi,
  WifiOff,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "../components/button";
import { cn } from "../lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────────
type ParticipantStatus = "Waiting" | "Connected" | "Completed";
type SessionStatus = "Scheduled" | "Running" | "Completed";

interface SessionData {
  id: string;
  experimentId: string;
  name: string;
  scheduledDate: string;
  status: SessionStatus;
  conditionSequence: string;
  totalTrials: number;
  currentTrial: number;
  currentCondition: string | null;
  participant1: {
    id: string; code: string; name: string; age: number; sex: string; school: string; status: ParticipantStatus;
    currentTrial?: number; lastAction?: string;
  };
  participant2: {
    id: string; code: string; name: string; age: number; sex: string; school: string; status: ParticipantStatus;
    currentTrial?: number; lastAction?: string;
  };
}

// ── Mock data ─────────────────────────────────────────────────────────────────
const mockScheduledSession: SessionData = {
  id: "1",
  experimentId: "exp1",
  name: "Sessão 1 - Manhã",
  scheduledDate: "2026-06-15T09:00",
  status: "Scheduled",
  conditionSequence: "ABAC",
  totalTrials: 64,
  currentTrial: 0,
  currentCondition: null,
  participant1: {
    id: "p001", code: "P001", name: "Ana Silva", age: 8, sex: "Feminino",
    school: "Escola Municipal Centro", status: "Waiting",
  },
  participant2: {
    id: "p002", code: "P002", name: "João Santos", age: 7, sex: "Masculino",
    school: "Escola Municipal Centro", status: "Waiting",
  },
};

// ── Mock trial results for export ─────────────────────────────────────────────
const mockTrialResults = Array.from({ length: 23 }, (_, i) => ({
  tentativa: i + 1,
  condicao: ["A", "B", "A", "C"][Math.floor(i / 16)],
  par: `Par ${(i % 8) + 1}`,
  distributorA: [6, 12, 8, 4, 10, 6, 2, 8, 0, 6, 10, 4, 6, 12, 8, 2][i % 16],
  distributorB: [6, 0, 4, 8, 2, 6, 10, 4, 12, 6, 2, 8, 6, 0, 4, 10][i % 16],
  julgamentoP1: Math.random() > 0.5 ? "justa" : "injusta",
  julgamentoP2: Math.random() > 0.5 ? "justa" : "injusta",
  puniuP1: Math.random() > 0.5,
  puniuP2: Math.random() > 0.5,
  concordaram: Math.random() > 0.5,
  culturante: Math.random() > 0.7,
  moedasCofrinhoFinal: Math.floor(Math.random() * 20),
}));

// ── Helpers ───────────────────────────────────────────────────────────────────
function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    Waiting: "bg-slate-100 text-slate-600 border-slate-200",
    Connected: "bg-green-50 text-green-700 border-green-200",
    Completed: "bg-blue-50 text-blue-700 border-blue-200",
  };
  return styles[status] || styles.Waiting;
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    Waiting: "Aguardando", Connected: "Conectado", Completed: "Concluído",
    Running: "Em Execução", Scheduled: "Agendada",
  };
  return labels[status] || status;
}

function getSessionStatusBadge(status: string) {
  const styles: Record<string, string> = {
    Running: "bg-amber-50 text-amber-700 border-amber-200",
    Scheduled: "bg-blue-50 text-blue-700 border-blue-200",
    Completed: "bg-green-50 text-green-700 border-green-200",
  };
  return styles[status] || styles.Scheduled;
}

function formatDateTime(dateTime: string) {
  return new Date(dateTime).toLocaleString("pt-BR", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

// ── Export to CSV (XLSX-like via CSV) ─────────────────────────────────────────
function exportToCSV(sessionName: string) {
  const headers = [
    "Tentativa", "Condição", "Par", "Moedas A", "Moedas B",
    "Julgamento P1", "Julgamento P2", "Puniu P1", "Puniu P2",
    "Concordaram", "Culturante", "Moedas Cofrinho"
  ];
  const rows = mockTrialResults.map((r) => [
    r.tentativa, r.condicao, r.par, r.distributorA, r.distributorB,
    r.julgamentoP1, r.julgamentoP2, r.puniuP1 ? "sim" : "não",
    r.puniuP2 ? "sim" : "não", r.concordaram ? "sim" : "não",
    r.culturante ? "sim" : "não", r.moedasCofrinhoFinal,
  ]);
  const csvContent = [headers, ...rows].map((r) => r.join(";")).join("\n");
  const blob = new Blob(["﻿" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${sessionName.replace(/\s+/g, "_")}_dados.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// ── Main component ─────────────────────────────────────────────────────────────
export function SessionMonitorPage() {
  const { id, sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState<SessionData>(mockScheduledSession);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  const [exportedCsv, setExportedCsv] = useState(false);
  const liveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Real-time simulation ──────────────────────────────────────────────────
  useEffect(() => {
    if (isLive && session.status === "Running") {
      liveIntervalRef.current = setInterval(() => {
        setSession((prev) => {
          if (prev.currentTrial >= prev.totalTrials) {
            setIsLive(false);
            return { ...prev, status: "Completed" as SessionStatus };
          }
          const nextTrial = prev.currentTrial + 1;
          const trialsPerCondition = 16;
          const conditionIndex = Math.min(Math.floor((nextTrial - 1) / trialsPerCondition), 3);
          return {
            ...prev,
            currentTrial: nextTrial,
            currentCondition: prev.conditionSequence[conditionIndex],
          };
        });
        setLastRefreshed(new Date());
      }, 2500);
    }
    return () => {
      if (liveIntervalRef.current) clearInterval(liveIntervalRef.current);
    };
  }, [isLive, session.status]);

  const handleStartRunning = () => {
    setSession((prev) => ({
      ...prev,
      status: "Running" as SessionStatus,
      currentTrial: 1,
      currentCondition: prev.conditionSequence[0],
      participant1: { ...prev.participant1, status: "Connected" as ParticipantStatus },
      participant2: { ...prev.participant2, status: "Connected" as ParticipantStatus },
    }));
    setIsLive(true);
  };

  const handleManualRefresh = () => {
    setLastRefreshed(new Date());
    setSession((prev) => {
      if (prev.status !== "Running") return prev;
      const nextTrial = Math.min(prev.currentTrial + 1, prev.totalTrials);
      const conditionIndex = Math.min(Math.floor((nextTrial - 1) / 16), 3);
      return { ...prev, currentTrial: nextTrial, currentCondition: prev.conditionSequence[conditionIndex] };
    });
  };

  const generateParticipantLink = (sId: string, pId: string) =>
    `${window.location.origin}/session/${sId}/participant/${pId}`;

  const handleCopyLink = (link: string, participantId: string) => {
    navigator.clipboard.writeText(link);
    setCopiedLink(participantId);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  const handleDownloadQR = (participantId: string, participantCode: string) => {
    const svg = document.getElementById(`qr-${participantId}`);
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const link = document.createElement("a");
      link.download = `QR-${participantCode}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  const handleExport = () => {
    exportToCSV(session.name);
    setExportedCsv(true);
    setTimeout(() => setExportedCsv(false), 2500);
  };

  const progressPct = session.totalTrials > 0
    ? Math.round((session.currentTrial / session.totalTrials) * 100)
    : 0;

  const conditionBlocks = session.conditionSequence.split("").map((cond, i) => {
    const start = i * 16 + 1;
    const end = (i + 1) * 16;
    const isCurrent = session.status === "Running" && session.currentTrial >= start && session.currentTrial <= end;
    const isDone = session.currentTrial > end;
    return { cond, start, end, isCurrent, isDone };
  });

  return (
    <main className="flex-1 flex flex-col bg-slate-50">
      <div className="p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">

          {/* Back */}
          <button
            onClick={() => navigate(`/researcher/experiments/${id}`)}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para o experimento
          </button>

          {/* Header */}
          <div className="mb-6">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-semibold text-slate-900 mb-2">{session.name}</h1>
                <div className="flex items-center gap-3 text-sm flex-wrap">
                  <span className={cn(
                    "inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border",
                    getSessionStatusBadge(session.status)
                  )}>
                    {getStatusLabel(session.status)}
                  </span>
                  <span className="text-slate-500 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDateTime(session.scheduledDate)}
                  </span>
                  {session.status === "Running" && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-500">
                      {isLive ? (
                        <><Wifi className="h-3.5 w-3.5 text-green-500" /><span className="text-green-600 font-medium">Ao vivo</span></>
                      ) : (
                        <><WifiOff className="h-3.5 w-3.5 text-slate-400" /><span>Pausado</span></>
                      )}
                      <span className="text-slate-400">· Atualizado {lastRefreshed.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                {session.status === "Running" && (
                  <>
                    <Button
                      size="sm"
                      variant={isLive ? "outline" : "default"}
                      className="gap-2"
                      onClick={() => setIsLive((v) => !v)}
                    >
                      <Activity className={cn("h-4 w-4", isLive && "text-green-500 animate-pulse")} />
                      {isLive ? "Pausar atualização" : "Atualização ao vivo"}
                    </Button>
                    <Button size="sm" variant="outline" className="gap-2" onClick={handleManualRefresh}>
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </>
                )}
                {(session.status === "Running" || session.status === "Completed") && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-2"
                    onClick={handleExport}
                  >
                    {exportedCsv ? (
                      <><CheckCircle2 className="h-4 w-4 text-green-600" /> Exportado!</>
                    ) : (
                      <><FileSpreadsheet className="h-4 w-4" /> Exportar .csv</>
                    )}
                  </Button>
                )}
                <a href="/game-preview" target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline" className="gap-2">
                    <Eye className="h-4 w-4" />
                    Pré-visualizar
                  </Button>
                </a>
              </div>
            </div>
          </div>

          {/* Banner: Scheduled */}
          {session.status === "Scheduled" && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-5 mb-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-white rounded-lg shadow-sm flex-shrink-0">
                  <Activity className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900 mb-1">Sessão ainda não iniciada</h3>
                  <p className="text-sm text-slate-600 mb-4">
                    Compartilhe os QR codes com os participantes. O jogo iniciará automaticamente
                    quando ambos clicarem em "COMEÇAR".
                  </p>
                  <Button size="sm" onClick={handleStartRunning} className="gap-2">
                    <Activity className="h-4 w-4" />
                    Simular início da sessão
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Session Progress */}
          {session.status === "Running" && (
            <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900">Progresso em Tempo Real</h2>
                {session.currentCondition && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-slate-600">Condição atual:</span>
                    <span className="inline-flex items-center px-3 py-1 rounded bg-slate-900 text-white font-semibold text-sm">
                      {session.currentCondition}
                    </span>
                  </div>
                )}
              </div>

              {/* Progress bar */}
              <div className="mb-5">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-700">
                    Tentativa <span className="font-semibold text-slate-900">{session.currentTrial}</span> de <span className="font-semibold">{session.totalTrials}</span>
                  </span>
                  <span className="text-slate-500 font-medium">{progressPct}%</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-700"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Condition blocks */}
              <div className="grid grid-cols-4 gap-2 mb-5">
                {conditionBlocks.map(({ cond, start, end, isCurrent, isDone }) => (
                  <div
                    key={cond}
                    className={cn(
                      "rounded-lg p-3 border text-center transition-all",
                      isCurrent ? "border-blue-400 bg-blue-50 shadow-sm" :
                        isDone ? "border-green-200 bg-green-50" :
                          "border-slate-200 bg-slate-50"
                    )}
                  >
                    <p className={cn(
                      "text-lg font-bold mb-0.5",
                      isCurrent ? "text-blue-700" : isDone ? "text-green-700" : "text-slate-400"
                    )}>
                      {cond}
                    </p>
                    <p className="text-xs text-slate-500">T{start}–{end}</p>
                    {isDone && <p className="text-xs text-green-600 font-medium mt-0.5">Concluída</p>}
                    {isCurrent && <p className="text-xs text-blue-600 font-medium mt-0.5">Ativa</p>}
                  </div>
                ))}
              </div>

              {/* Protocol summary */}
              <div className="grid grid-cols-4 gap-4 pt-4 border-t border-slate-200">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Sequência</p>
                  <p className="text-sm font-medium text-slate-900 font-mono">
                    {session.conditionSequence.split("").join(" → ")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Condições</p>
                  <p className="text-sm font-medium text-slate-900">4 (A, B, C, D)</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Total tentativas</p>
                  <p className="text-sm font-medium text-slate-900">{session.totalTrials}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Por condição</p>
                  <p className="text-sm font-medium text-slate-900">16</p>
                </div>
              </div>
            </div>
          )}

          {/* Completed summary */}
          {session.status === "Completed" && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-5 mb-6 flex items-start gap-4">
              <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900 mb-1">Sessão concluída</h3>
                <p className="text-sm text-slate-600">
                  Todas as {session.totalTrials} tentativas foram completadas. Os dados estão disponíveis para exportação.
                </p>
              </div>
              <Button size="sm" variant="outline" className="gap-2 flex-shrink-0" onClick={handleExport}>
                <Download className="h-4 w-4" />
                Exportar dados
              </Button>
            </div>
          )}

          {/* Participants */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">Dupla de Participantes</h2>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Users className="h-4 w-4" />
                  <span>2 participantes</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
              {[session.participant1, session.participant2].map((participant, idx) => {
                const link = generateParticipantLink(sessionId || "", participant.id);
                return (
                  <div key={participant.id} className="p-6">
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-slate-900 mb-1">{participant.code}</h3>
                          <p className="text-sm text-slate-600">{participant.name}</p>
                        </div>
                        <span className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border",
                          getStatusBadge(participant.status)
                        )}>
                          {participant.status === "Connected" ? (
                            <User className="h-4 w-4" />
                          ) : participant.status === "Completed" ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <Clock className="h-4 w-4" />
                          )}
                          {getStatusLabel(participant.status)}
                        </span>
                      </div>

                      {/* Info */}
                      <div className="grid grid-cols-3 gap-3 p-3 bg-slate-50 rounded-lg text-xs">
                        <div>
                          <p className="text-slate-500 mb-0.5">Idade</p>
                          <p className="font-medium text-slate-900">{participant.age}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 mb-0.5">Sexo</p>
                          <p className="font-medium text-slate-900">{participant.sex}</p>
                        </div>
                        <div className="col-span-3">
                          <p className="text-slate-500 mb-0.5">Escola</p>
                          <p className="font-medium text-slate-900">{participant.school}</p>
                        </div>
                      </div>

                      {/* Trial progress for connected participant */}
                      {session.status === "Running" && participant.status === "Connected" && (
                        <div className="mt-3 p-2.5 bg-blue-50 border border-blue-100 rounded-lg">
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="text-blue-700 font-medium flex items-center gap-1">
                              <Activity className="h-3 w-3" />
                              Participante {idx + 1}
                            </span>
                            <span className="text-blue-600">T{session.currentTrial}/{session.totalTrials}</span>
                          </div>
                          <div className="h-1.5 bg-blue-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-500 rounded-full transition-all duration-500"
                              style={{ width: `${(session.currentTrial / session.totalTrials) * 100}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* QR Code */}
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-4 flex justify-center">
                      <QRCodeSVG
                        id={`qr-${participant.id}`}
                        value={link}
                        size={160}
                        level="H"
                        includeMargin
                      />
                    </div>

                    {/* Link + actions */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={link}
                          readOnly
                          className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-600 font-mono"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCopyLink(link, participant.id)}
                        >
                          {copiedLink === participant.id ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full gap-2"
                        onClick={() => handleDownloadQR(participant.id, participant.code)}
                      >
                        <Download className="h-4 w-4" />
                        Baixar QR Code
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Connection status footer */}
          {session.status === "Scheduled" && (
            <div className="mt-4 p-4 bg-slate-100 border border-slate-200 rounded-lg">
              <div className="flex items-start gap-3">
                <div className={cn(
                  "flex-shrink-0 w-2 h-2 rounded-full mt-1.5",
                  session.participant1.status === "Connected" && session.participant2.status === "Connected"
                    ? "bg-green-500" : "bg-slate-400"
                )} />
                <p className="text-sm text-slate-700">
                  {session.participant1.status === "Connected" && session.participant2.status === "Connected"
                    ? "Ambos conectados — o jogo iniciará em breve."
                    : "Aguardando os participantes escanearem os QR codes."}
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </main>
  );
}
