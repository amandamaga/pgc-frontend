import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, Plus, Trash2, Play, Monitor, UserPlus, ChevronDown } from "lucide-react";
import { Button } from "../components/button";
import { EmptyState } from "../components/empty-state";
import { cn } from "../lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Participant } from "./participants-global";
import { saveSession, type SessionLanguageCode } from "../lib/session-store";

// Mock global participants - in real app, fetch from backend
const mockGlobalParticipants: Participant[] = [
  { 
    id: "1", 
    code: "P001", 
    age: 24, 
    sex: "Feminino", 
    school: "Departamento de Psicologia",
    createdAt: "2026-03-01"
  },
  { 
    id: "2", 
    code: "P002", 
    age: 22, 
    sex: "Masculino", 
    school: "Laboratório de Neurociência",
    createdAt: "2026-03-01"
  },
  { 
    id: "3", 
    code: "P003", 
    age: 26, 
    sex: "Feminino", 
    school: "Ciências Comportamentais",
    createdAt: "2026-03-02"
  },
  { 
    id: "4", 
    code: "P004", 
    age: 23, 
    sex: "Masculino", 
    school: "Ciência Cognitiva",
    createdAt: "2026-03-02"
  },
  { 
    id: "5", 
    code: "P005", 
    age: 25, 
    sex: "Feminino", 
    school: "Departamento de Psicologia",
    createdAt: "2026-03-03"
  },
];

interface Session {
  id: string;
  name: string;
  participant1: Participant;
  participant2: Participant;
  scheduledDateTime: string;
  status: "Scheduled" | "Running" | "Completed";
  language: SessionLanguageCode;
}

// Mock sessions - cada sessão tem 1 dupla
const mockSessions: Session[] = [
  {
    id: "1",
    name: "Sessão Matinal - Dupla 1",
    participant1: mockGlobalParticipants[0],
    participant2: mockGlobalParticipants[1],
    scheduledDateTime: "2026-03-10T09:00",
    status: "Completed",
    language: "pt-BR",
  },
  {
    id: "2",
    name: "Sessão da Tarde - Dupla 2",
    participant1: mockGlobalParticipants[4],
    participant2: mockGlobalParticipants[2],
    scheduledDateTime: "2026-03-10T14:00",
    status: "Scheduled",
    language: "pt-BR",
  },
];

export function SessionsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState(mockSessions);

  // Mirror mock sessions into the session-store so the game flow can read
  // session.language by sessionId (no backend yet).
  useEffect(() => {
    sessions.forEach((s) => saveSession({ id: s.id, language: s.language }));
  }, [sessions]);

  const [globalParticipants, setGlobalParticipants] = useState(mockGlobalParticipants);
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  
  const [sessionFormData, setSessionFormData] = useState<{
    name: string;
    scheduledDateTime: string;
    participant1Id: string;
    participant2Id: string;
    language: SessionLanguageCode | "";
  }>({
    name: "",
    scheduledDateTime: "",
    participant1Id: "",
    participant2Id: "",
    language: "",
  });

  // States for creating new participants inline
  const [isCreatingParticipant1, setIsCreatingParticipant1] = useState(false);
  const [isCreatingParticipant2, setIsCreatingParticipant2] = useState(false);
  
  const [newParticipant1, setNewParticipant1] = useState({
    code: "",
    age: "",
    sex: "",
    school: "",
  });
  
  const [newParticipant2, setNewParticipant2] = useState({
    code: "",
    age: "",
    sex: "",
    school: "",
  });

  const handleCreateNewParticipant = (participantNumber: 1 | 2) => {
    const data = participantNumber === 1 ? newParticipant1 : newParticipant2;
    
    const newParticipant: Participant = {
      id: String(globalParticipants.length + 1),
      code: data.code,
      age: Number(data.age),
      sex: data.sex,
      school: data.school,
      createdAt: new Date().toISOString().split('T')[0],
    };
    
    setGlobalParticipants([...globalParticipants, newParticipant]);
    
    if (participantNumber === 1) {
      setSessionFormData({ ...sessionFormData, participant1Id: newParticipant.id });
      setIsCreatingParticipant1(false);
      setNewParticipant1({ code: "", age: "", sex: "", school: "" });
    } else {
      setSessionFormData({ ...sessionFormData, participant2Id: newParticipant.id });
      setIsCreatingParticipant2(false);
      setNewParticipant2({ code: "", age: "", sex: "", school: "" });
    }
  };

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    
    const p1 = globalParticipants.find(p => p.id === sessionFormData.participant1Id);
    const p2 = globalParticipants.find(p => p.id === sessionFormData.participant2Id);
    
    if (!p1 || !p2) {
      alert("Por favor, selecione ou crie os dois participantes");
      return;
    }
    
    if (p1.id === p2.id) {
      alert("Os participantes devem ser diferentes");
      return;
    }

    if (!sessionFormData.language) {
      alert("Por favor, selecione o idioma da sessão");
      return;
    }

    const newId = String(sessions.length + 1);
    const newSession: Session = {
      id: newId,
      name: sessionFormData.name,
      participant1: p1,
      participant2: p2,
      scheduledDateTime: sessionFormData.scheduledDateTime,
      status: "Scheduled",
      language: sessionFormData.language,
    };

    saveSession({ id: newId, language: sessionFormData.language });

    setSessions([...sessions, newSession]);
    setSessionFormData({
      name: "",
      scheduledDateTime: "",
      participant1Id: "",
      participant2Id: "",
      language: "",
    });
    setIsSessionModalOpen(false);
  };

  const handleDeleteSession = (sessionId: string) => {
    setSessions(sessions.filter((s) => s.id !== sessionId));
  };

  const handleStartSession = (sessionId: string) => {
    setSessions(
      sessions.map((s) => (s.id === sessionId ? { ...s, status: "Running" as const } : s))
    );
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      Completed: "bg-green-50 text-green-700 border-green-200",
      Scheduled: "bg-blue-50 text-blue-700 border-blue-200",
      Running: "bg-amber-50 text-amber-700 border-amber-200",
    };
    return styles[status as keyof typeof styles] || styles.Scheduled;
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      Completed: "Concluída",
      Scheduled: "Agendada",
      Running: "Em Execução",
    };
    return labels[status] || status;
  };

  const formatDateTime = (dateTime: string) => {
    if (!dateTime) return "-";
    const date = new Date(dateTime);
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const selectedP1 = globalParticipants.find(p => p.id === sessionFormData.participant1Id);
  const selectedP2 = globalParticipants.find(p => p.id === sessionFormData.participant2Id);

  return (
    <main className="flex-1 flex flex-col bg-white">
      <div className="p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Back button */}
          <button
            onClick={() => navigate(`/researcher/experiments/${id}`)}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para o experimento
          </button>

          {/* Header */}
          <div className="mb-6 flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-3xl font-semibold text-slate-900 mb-2">Sessões</h1>
              <p className="text-sm text-slate-600">
                Configure sessões experimentais. Cada sessão contém exatamente 2 participantes (uma dupla) que executarão as 64 tentativas.
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2"
              onClick={() => navigate("/researcher/participants")}
            >
              <UserPlus className="h-4 w-4" />
              Gerenciar Participantes
            </Button>
          </div>

          {/* Actions bar */}
          <div className="flex items-center gap-3 mb-6">
            <Button size="sm" className="gap-2" onClick={() => setIsSessionModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Nova Sessão
            </Button>
          </div>

          {/* Content card */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900">Sessões Configuradas</h2>
            </div>

            {sessions.length === 0 ? (
              <EmptyState
                title="Nenhuma sessão criada ainda"
                description="Crie sessões com duplas de participantes para começar a coletar dados."
                actionLabel="Criar primeira sessão"
                onAction={() => setIsSessionModalOpen(true)}
              />
            ) : (
              <div className="divide-y divide-slate-200">
                {sessions.map((session) => (
                  <div key={session.id} className="px-6 py-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium text-slate-900">{session.name}</h3>
                          <span
                            className={cn(
                              "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
                              getStatusBadge(session.status)
                            )}
                          >
                            {getStatusLabel(session.status)}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border bg-slate-50 text-slate-700 border-slate-200">
                            {session.language === "no-NO" ? "Norsk" : "Português"}
                          </span>
                        </div>
                        <div className="text-sm text-slate-600 mb-2">
                          <span className="font-medium">Agendado:</span>{" "}
                          {formatDateTime(session.scheduledDateTime)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-500" />
                            <span>{session.participant1.code} - {session.participant1.sex}, {session.participant1.age}</span>
                          </div>
                          <span className="text-slate-400">•</span>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-purple-500" />
                            <span>{session.participant2.code} - {session.participant2.sex}, {session.participant2.age}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {session.status === "Scheduled" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="gap-1"
                            onClick={() => handleStartSession(session.id)}
                          >
                            <Play className="h-3 w-3" />
                            Iniciar
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-1"
                          onClick={() =>
                            navigate(`/researcher/experiments/${id}/sessions/${session.id}/monitor`)
                          }
                        >
                          <Monitor className="h-4 w-4" />
                          Monitorar
                        </Button>
                        {session.status === "Scheduled" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteSession(session.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Completion message */}
          {sessions.length > 0 && (
            <div className="mt-6 space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800">
                  ✓ Sessões configuradas! Você pode iniciar as sessões e monitorá-las em tempo real.
                </p>
              </div>
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => navigate(`/researcher/experiments/${id}`)}>
                  Voltar para Visão Geral do Experimento
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Session Modal */}
      <Dialog open={isSessionModalOpen} onOpenChange={setIsSessionModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Criar Nova Sessão</DialogTitle>
            <DialogDescription>
              Selecione ou cadastre uma dupla de participantes que executarão as 64 tentativas juntos.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSession}>
            <div className="space-y-6 py-4">
              {/* Session Name */}
              <div>
                <label htmlFor="sessionName" className="block text-sm font-medium text-slate-900 mb-2">
                  Nome da Sessão <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="sessionName"
                  value={sessionFormData.name}
                  onChange={(e) =>
                    setSessionFormData({ ...sessionFormData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  placeholder="ex: Sessão Matinal - Dupla 1"
                  required
                />
              </div>

              {/* Scheduled Date/Time */}
              <div>
                <label htmlFor="scheduledDateTime" className="block text-sm font-medium text-slate-900 mb-2">
                  Data e Horário <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  id="scheduledDateTime"
                  value={sessionFormData.scheduledDateTime}
                  onChange={(e) =>
                    setSessionFormData({ ...sessionFormData, scheduledDateTime: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  required
                />
              </div>

              {/* Language — required, no default (per spec) */}
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Idioma da Sessão <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-3">
                  Fixo para toda a sessão. Toda a interface e os dados coletados serão etiquetados com este idioma.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {([
                    { code: "pt-BR" as const, label: "Português", sub: "pt-BR" },
                    { code: "no-NO" as const, label: "Norsk", sub: "no-NO" },
                  ]).map((opt) => {
                    const selected = sessionFormData.language === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() =>
                          setSessionFormData({ ...sessionFormData, language: opt.code })
                        }
                        className={cn(
                          "flex items-center justify-between px-4 py-3 rounded-md border text-sm transition-colors text-left",
                          selected
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-white text-slate-900 hover:border-slate-400"
                        )}
                        aria-pressed={selected}
                      >
                        <span className="font-medium">{opt.label}</span>
                        <span className={cn("text-xs", selected ? "text-slate-300" : "text-slate-500")}>
                          {opt.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Participant 1 */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-900">Participante 1</h3>
                  {!isCreatingParticipant1 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-xs gap-1"
                      onClick={() => setIsCreatingParticipant1(true)}
                    >
                      <Plus className="h-3 w-3" />
                      Criar Novo
                    </Button>
                  )}
                </div>
                
                {isCreatingParticipant1 ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Código <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={newParticipant1.code}
                          onChange={(e) => setNewParticipant1({ ...newParticipant1, code: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                          placeholder="ex: P006"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Idade <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          value={newParticipant1.age}
                          onChange={(e) => setNewParticipant1({ ...newParticipant1, age: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                          placeholder="ex: 24"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Sexo <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={newParticipant1.sex}
                          onChange={(e) => setNewParticipant1({ ...newParticipant1, sex: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                          required
                        >
                          <option value="">Selecione</option>
                          <option value="Masculino">Masculino</option>
                          <option value="Feminino">Feminino</option>
                          <option value="Outro">Outro</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Escola
                        </label>
                        <input
                          type="text"
                          value={newParticipant1.school}
                          onChange={(e) => setNewParticipant1({ ...newParticipant1, school: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                          placeholder="opcional"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleCreateNewParticipant(1)}
                        disabled={!newParticipant1.code || !newParticipant1.age || !newParticipant1.sex}
                      >
                        Cadastrar P1
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setIsCreatingParticipant1(false);
                          setNewParticipant1({ code: "", age: "", sex: "", school: "" });
                        }}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Selecionar Participante <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={sessionFormData.participant1Id}
                      onChange={(e) => setSessionFormData({ ...sessionFormData, participant1Id: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                      required
                    >
                      <option value="">Selecione um participante...</option>
                      {globalParticipants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.code} - {p.sex}, {p.age} anos
                        </option>
                      ))}
                    </select>
                    {selectedP1 && (
                      <p className="text-xs text-slate-600 mt-1">
                        {selectedP1.school}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Participant 2 */}
              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-900">Participante 2</h3>
                  {!isCreatingParticipant2 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-xs gap-1"
                      onClick={() => setIsCreatingParticipant2(true)}
                    >
                      <Plus className="h-3 w-3" />
                      Criar Novo
                    </Button>
                  )}
                </div>
                
                {isCreatingParticipant2 ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Código <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={newParticipant2.code}
                          onChange={(e) => setNewParticipant2({ ...newParticipant2, code: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                          placeholder="ex: P007"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Idade <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          value={newParticipant2.age}
                          onChange={(e) => setNewParticipant2({ ...newParticipant2, age: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                          placeholder="ex: 22"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Sexo <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={newParticipant2.sex}
                          onChange={(e) => setNewParticipant2({ ...newParticipant2, sex: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                          required
                        >
                          <option value="">Selecione</option>
                          <option value="Masculino">Masculino</option>
                          <option value="Feminino">Feminino</option>
                          <option value="Outro">Outro</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Escola
                        </label>
                        <input
                          type="text"
                          value={newParticipant2.school}
                          onChange={(e) => setNewParticipant2({ ...newParticipant2, school: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                          placeholder="opcional"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleCreateNewParticipant(2)}
                        disabled={!newParticipant2.code || !newParticipant2.age || !newParticipant2.sex}
                      >
                        Cadastrar P2
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setIsCreatingParticipant2(false);
                          setNewParticipant2({ code: "", age: "", sex: "", school: "" });
                        }}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Selecionar Participante <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={sessionFormData.participant2Id}
                      onChange={(e) => setSessionFormData({ ...sessionFormData, participant2Id: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                      required
                    >
                      <option value="">Selecione um participante...</option>
                      {globalParticipants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.code} - {p.sex}, {p.age} anos
                        </option>
                      ))}
                    </select>
                    {selectedP2 && (
                      <p className="text-xs text-slate-600 mt-1">
                        {selectedP2.school}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsSessionModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit">Criar Sessão</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}