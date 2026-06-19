import { useParams, useNavigate } from "react-router";
import { useState } from "react";
import { 
  ArrowLeft, 
  Edit2, 
  Monitor, 
  Plus, 
  Clock, 
  Users, 
  Calendar,
  Sparkles,
  Check,
  BarChart3,
  Settings,
  FileText,
  ChevronRight,
  Download,
  Search,
  X
} from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "../components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Participant } from "./participants-global";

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

// Mock data - in real app, fetch based on id
// Change hasData to false to see empty state
const hasData = true;

const mockExperiment = hasData ? {
  id: "1",
  name: "Estudo de Punição Altruísta",
  description:
    "Investigando como os participantes fazem escolhas quando confrontados com distribuições injustas de recursos.",
  status: "Ativo",
  conditionSequence: "ABAC",
  createdAt: "1 de março de 2026",
  totalTrials: 64,
} : {
  id: "1",
  name: "Meu Novo Experimento",
  description: "",
  status: "Rascunho",
  conditionSequence: "ABAC",
  createdAt: "6 de março de 2026",
  totalTrials: 64,
};

// Mock progress data
const mockProgress = hasData ? {
  sessions: 5,
  totalParticipants: 10,
} : {
  sessions: 0,
  totalParticipants: 0,
};

// Helper function to get current condition based on trial number
const getCurrentCondition = (trial: number, sequence: string): string => {
  const trialsPerCondition = 16;
  const conditionIndex = Math.floor((trial - 1) / trialsPerCondition);
  return sequence[conditionIndex] || sequence[0];
};

// Mock sessions
const mockSessions = hasData ? [
  {
    id: "1",
    name: "Sessão 1 - Manhã",
    scheduledDate: "2026-03-10T09:00",
    status: "Running",
    participant1: { code: "P001", name: "Ana Silva", status: "Connected" },
    participant2: { code: "P002", name: "João Santos", status: "Connected" },
    currentTrial: 23,
    currentCondition: getCurrentCondition(23, mockExperiment.conditionSequence),
    startedAt: "2026-03-10T09:05",
    duration: 32, // minutos decorridos
  },
  {
    id: "2",
    name: "Sessão 2 - Tarde",
    scheduledDate: "2026-03-10T14:00",
    status: "Scheduled",
    participant1: { code: "P003", name: "Maria Oliveira", status: "Waiting" },
    participant2: { code: "P004", name: "Carlos Lima", status: "Waiting" },
    currentTrial: 0,
    currentCondition: null,
    estimatedDuration: 45, // duração estimada em minutos
  },
  {
    id: "3",
    name: "Sessão 3 - Manhã",
    scheduledDate: "2026-03-11T09:00",
    status: "Scheduled",
    participant1: { code: "P005", name: "Pedro Costa", status: "Waiting" },
    participant2: { code: "P006", name: "Lucia Ferreira", status: "Waiting" },
    currentTrial: 0,
    currentCondition: null,
    estimatedDuration: 45,
  },
  {
    id: "4",
    name: "Estudo Piloto",
    scheduledDate: "2026-03-05T10:00",
    status: "Completed",
    participant1: { code: "P007", name: "Roberto Alves", status: "Completed" },
    participant2: { code: "P008", name: "Sandra Rocha", status: "Completed" },
    currentTrial: 64,
    currentCondition: null,
    startedAt: "2026-03-05T10:05",
    completedAt: "2026-03-05T10:52",
    duration: 47, // duração real em minutos
  },
  {
    id: "5",
    name: "Sessão 4 - Manhã",
    scheduledDate: "2026-03-12T09:00",
    status: "Completed",
    participant1: { code: "P009", name: "Julia Martins", status: "Completed" },
    participant2: { code: "P010", name: "Rafael Sousa", status: "Completed" },
    currentTrial: 64,
    currentCondition: null,
    startedAt: "2026-03-12T09:03",
    completedAt: "2026-03-12T09:46",
    duration: 43,
  },
] : [];

export function ExperimentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isProtocolModalOpen, setIsProtocolModalOpen] = useState(false);
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);

  // Inline editing state
  const [experimentName, setExperimentName] = useState(mockExperiment.name);
  const [experimentDesc, setExperimentDesc] = useState(mockExperiment.description);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [editNameDraft, setEditNameDraft] = useState(mockExperiment.name);
  const [editDescDraft, setEditDescDraft] = useState(mockExperiment.description);
  const [savedName, setSavedName] = useState(false);
  const [savedDesc, setSavedDesc] = useState(false);

  const commitName = () => {
    if (editNameDraft.trim()) {
      setExperimentName(editNameDraft.trim());
      setSavedName(true);
      setTimeout(() => setSavedName(false), 1800);
    }
    setIsEditingName(false);
  };

  const commitDesc = () => {
    setExperimentDesc(editDescDraft);
    setSavedDesc(true);
    setTimeout(() => setSavedDesc(false), 1800);
    setIsEditingDesc(false);
  };

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [hideCompleted, setHideCompleted] = useState(false);
  
  // Global participants state
  const [globalParticipants, setGlobalParticipants] = useState(mockGlobalParticipants);
  
  // Session form state
  const [sessionFormData, setSessionFormData] = useState({
    name: "",
    scheduledDateTime: "",
    participant1Id: "",
    participant2Id: "",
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
    
    // In real app, this would create the session via API
    alert(`Sessão "${sessionFormData.name}" criada com sucesso!\nParticipante 1: ${p1.code}\nParticipante 2: ${p2.code}`);
    
    setSessionFormData({
      name: "",
      scheduledDateTime: "",
      participant1Id: "",
      participant2Id: "",
    });
    setIsSessionModalOpen(false);
  };

  const selectedP1 = globalParticipants.find(p => p.id === sessionFormData.participant1Id);
  const selectedP2 = globalParticipants.find(p => p.id === sessionFormData.participant2Id);

  const getStatusBadge = (status: string) => {
    const styles = {
      Ativo: "bg-green-50 text-green-700 border-green-200",
      Rascunho: "bg-slate-50 text-slate-600 border-slate-200",
      Concluído: "bg-blue-50 text-blue-700 border-blue-200",
      Arquivado: "bg-slate-50 text-slate-500 border-slate-200",
    };
    return styles[status as keyof typeof styles] || styles.Rascunho;
  };

  const getSessionStatusBadge = (status: string) => {
    const styles = {
      Running: "bg-amber-50 text-amber-700 border-amber-200",
      Scheduled: "bg-blue-50 text-blue-700 border-blue-200",
      Completed: "bg-green-50 text-green-700 border-green-200",
      Cancelled: "bg-slate-50 text-slate-500 border-slate-200",
    };
    return styles[status as keyof typeof styles] || styles.Scheduled;
  };

  const getSessionStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      Running: "Em Execução",
      Scheduled: "Agendada",
      Completed: "Concluída",
      Cancelled: "Cancelada",
    };
    return labels[status] || status;
  };

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDateCompact = (dateTime: string) => {
    const date = new Date(dateTime);
    return date.toLocaleString("pt-BR", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Filter sessions based on search query and hideCompleted toggle
  const filterSessions = (sessions: any[]) => {
    return sessions.filter((session) => {
      // Filter by hideCompleted
      if (hideCompleted && session.status === "Completed") {
        return false;
      }
      
      // Filter by search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = session.name.toLowerCase().includes(query);
        const matchesP1 = session.participant1.code.toLowerCase().includes(query);
        const matchesP2 = session.participant2.code.toLowerCase().includes(query);
        return matchesName || matchesP1 || matchesP2;
      }
      
      return true;
    });
  };

  const filteredSessions = filterSessions(mockSessions);
  const runningSessions = filteredSessions.filter((s) => s.status === "Running");
  const scheduledSessions = filteredSessions.filter((s) => s.status === "Scheduled");
  const completedSessions = filteredSessions.filter((s) => s.status === "Completed");

  // Check if this is a new experiment (no data)
  const isNewExperiment = mockProgress.sessions === 0;

  // Export all sessions to CSV
  const exportAllSessionsToCSV = () => {
    const csvData = [
      ['Nome', 'Data/Horário', 'Status', 'Progresso', 'Condição Atual', 'Participante 1', 'Participante 2', 'Status P1', 'Status P2']
    ];

    mockSessions.forEach(session => {
      csvData.push([
        session.name,
        new Date(session.scheduledDate).toLocaleString('pt-BR'),
        getSessionStatusLabel(session.status),
        `${session.currentTrial}/64`,
        session.currentCondition || 'N/A',
        `${session.participant1.code} - ${session.participant1.name}`,
        `${session.participant2.code} - ${session.participant2.name}`,
        session.participant1.status,
        session.participant2.status
      ]);
    });

    const csvContent = csvData.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${mockExperiment.name.replace(/\s+/g, '-')}-todas-sessoes.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main className="flex-1 flex flex-col bg-white">
      <div className="p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Back button */}
          <button
            onClick={() => navigate("/researcher")}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para experimentos
          </button>

          {/* Header Section */}
          <div className="space-y-4">
            {/* Title and Edit Button */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-3">
                {/* Title - inline editable */}
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      autoFocus
                      value={editNameDraft}
                      onChange={(e) => setEditNameDraft(e.target.value)}
                      onBlur={commitName}
                      onKeyDown={(e) => { if (e.key === "Enter") commitName(); if (e.key === "Escape") setIsEditingName(false); }}
                      className="flex-1 text-3xl font-semibold text-slate-900 bg-transparent border-b-2 border-blue-400 outline-none pb-0.5"
                    />
                    <button onClick={commitName} className="p-1.5 rounded-md bg-green-50 border border-green-200 text-green-600 hover:bg-green-100 transition-colors">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={() => setIsEditingName(false)} className="p-1.5 rounded-md bg-slate-50 border border-slate-200 text-slate-500 hover:bg-slate-100 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 group">
                    <h1 className="text-3xl font-semibold text-slate-900">{experimentName}</h1>
                    <button
                      onClick={() => { setEditNameDraft(experimentName); setIsEditingName(true); }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    {savedName && <span className="text-xs text-green-600 font-medium flex items-center gap-1"><Check className="h-3 w-3" /> Salvo</span>}
                  </div>
                )}

                {/* Status and Date */}
                <div className="flex items-center gap-3">
                  <span className={cn("inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border", getStatusBadge(mockExperiment.status))}>
                    {mockExperiment.status}
                  </span>
                  <span className="text-sm text-slate-500">Criado em {mockExperiment.createdAt}</span>
                </div>

                {/* Description - inline editable */}
                {isEditingDesc ? (
                  <div className="space-y-2">
                    <textarea
                      autoFocus
                      value={editDescDraft}
                      onChange={(e) => setEditDescDraft(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Escape") setIsEditingDesc(false); }}
                      rows={3}
                      className="w-full max-w-3xl text-sm text-slate-600 bg-slate-50 border border-blue-300 rounded-md p-2.5 outline-none resize-none focus:ring-1 focus:ring-blue-400"
                    />
                    <div className="flex items-center gap-2">
                      <button onClick={commitDesc} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors">
                        <Check className="h-3 w-3" /> Salvar
                      </button>
                      <button onClick={() => setIsEditingDesc(false)} className="text-xs text-slate-500 hover:text-slate-700">Cancelar</button>
                    </div>
                  </div>
                ) : experimentDesc ? (
                  <div className="flex items-start gap-2 group">
                    <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">{experimentDesc}</p>
                    <button
                      onClick={() => { setEditDescDraft(experimentDesc); setIsEditingDesc(true); }}
                      className="opacity-0 group-hover:opacity-100 mt-0.5 p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all flex-shrink-0"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    {savedDesc && <span className="text-xs text-green-600 font-medium flex items-center gap-1 mt-0.5"><Check className="h-3 w-3" /> Salvo</span>}
                  </div>
                ) : (
                  <button
                    onClick={() => { setEditDescDraft(""); setIsEditingDesc(true); }}
                    className="flex items-center gap-2 text-sm text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Adicionar descrição
                  </button>
                )}
              </div>

              {/* Edit Button — still shows for secondary editing context */}
              <Button
                variant="outline"
                size="sm"
                className="gap-2 flex-shrink-0"
                onClick={() => { setEditNameDraft(experimentName); setIsEditingName(true); }}
              >
                <Edit2 className="h-3.5 w-3.5" />
                Editar nome
              </Button>
            </div>

            {/* Compact Protocol Summary */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-slate-700">Protocolo:</span>
                <span className="font-mono text-slate-900 font-medium">
                  {mockExperiment.conditionSequence.split('').join(' → ')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <span>4 condições</span>
                  <span>•</span>
                  <span>64 tentativas</span>
                  <span>•</span>
                  <span>16 por condição</span>
                </div>
                <Dialog open={isProtocolModalOpen} onOpenChange={setIsProtocolModalOpen}>
                  <DialogTrigger asChild>
                    <button className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors">
                      <FileText className="h-3.5 w-3.5" />
                      Ver detalhes
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Protocolo Completo</DialogTitle>
                      <DialogDescription>
                        Detalhes da configuração experimental
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-5 py-4">
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase mb-2">
                          Sequência Experimental
                        </p>
                        <div className="flex items-center gap-2 text-base font-medium text-slate-900">
                          {mockExperiment.conditionSequence.split('').map((condition, index) => (
                            <span key={index} className="flex items-center gap-2">
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-slate-100 border border-slate-200">
                                {condition}
                              </span>
                              {index < mockExperiment.conditionSequence.length - 1 && (
                                <span className="text-slate-400">→</span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase mb-1">
                          Condições
                        </p>
                        <p className="text-sm text-slate-900">4 condições (A, B, C, D)</p>
                        <p className="text-xs text-slate-600 mt-1">16 tentativas por condição</p>
                      </div>
                      
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase mb-1">
                          Tentativas
                        </p>
                        <p className="text-sm font-medium text-slate-900">64 tentativas totais</p>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase mb-1">
                          Estrutura da Sessão
                        </p>
                        <p className="text-sm text-slate-900">1 sessão = 1 dupla</p>
                        <p className="text-xs text-slate-600 mt-1">2 participantes por sessão</p>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase mb-1">
                          Cartões de Estímulo
                        </p>
                        <p className="text-sm text-green-700 flex items-center gap-1">
                          <Check className="h-3 w-3" />
                          Pré-configurados
                        </p>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>

          {/* Welcome Banner - Only show for new experiments */}
          {isNewExperiment && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-white rounded-lg shadow-sm flex-shrink-0">
                  <Sparkles className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">
                    Comece a Coletar Dados
                  </h2>
                  <p className="text-sm text-slate-700 mb-4 leading-relaxed">
                    Crie sessões experimentais cadastrando duplas de participantes (exatamente 2 por sessão). 
                    Cada sessão executa automaticamente as 64 tentativas do protocolo.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => setIsSessionModalOpen(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Primeira Sessão
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Sessions */}
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className={cn(
                "p-2.5 rounded-lg mb-3 w-fit",
                isNewExperiment ? "bg-slate-100" : "bg-blue-50"
              )}>
                <Calendar className={cn(
                  "h-5 w-5",
                  isNewExperiment ? "text-slate-400" : "text-blue-600"
                )} />
              </div>
              <p className={cn(
                "text-2xl font-semibold mb-1",
                isNewExperiment ? "text-slate-300" : "text-slate-900"
              )}>
                {mockProgress.sessions}
              </p>
              <p className="text-xs text-slate-600 font-medium">Sessões</p>
            </div>

            {/* Total Participants */}
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className={cn(
                "p-2.5 rounded-lg mb-3 w-fit",
                isNewExperiment ? "bg-slate-100" : "bg-green-50"
              )}>
                <Users className={cn(
                  "h-5 w-5",
                  isNewExperiment ? "text-slate-400" : "text-green-600"
                )} />
              </div>
              <p className={cn(
                "text-2xl font-semibold mb-1",
                isNewExperiment ? "text-slate-300" : "text-slate-900"
              )}>
                {mockProgress.totalParticipants}
              </p>
              <p className="text-xs text-slate-600 font-medium">Participantes</p>
            </div>

            {/* Trials */}
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="p-2.5 rounded-lg mb-3 w-fit bg-purple-50">
                <BarChart3 className="h-5 w-5 text-purple-600" />
              </div>
              <p className="text-2xl font-semibold text-slate-900 mb-1">64</p>
              <p className="text-xs text-slate-600 font-medium">Tentativas</p>
            </div>

            {/* Conditions */}
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="p-2.5 rounded-lg mb-3 w-fit bg-amber-50">
                <Settings className="h-5 w-5 text-amber-600" />
              </div>
              <p className="text-2xl font-semibold text-slate-900 mb-1">4</p>
              <p className="text-xs text-slate-600 font-medium">Condições</p>
            </div>
          </div>

          {/* Sessions List - Full Width */}
          {isNewExperiment ? (
            // Quick Start Guide for new experiments
            <div className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 bg-white">
                <h2 className="text-lg font-semibold text-slate-900">Como Executar</h2>
              </div>
              <div className="p-6 bg-white">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-semibold">
                      1
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-slate-900 mb-1">
                        Criar Sessão
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Cadastre uma nova sessão com nome, data/horário e os dados da dupla de
                        participantes (código, idade, sexo, escola).
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-semibold">
                      2
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-slate-900 mb-1">
                        Iniciar Sessão
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Gere QR codes para os participantes da dupla acessarem o jogo. 
                        As 64 tentativas serão executadas automaticamente.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-sm font-semibold">
                      3
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-slate-900 mb-1">
                        Monitorar em Tempo Real
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Acompanhe o progresso enquanto a dupla completa as tentativas do experimento.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-200">
                  <Button
                    className="w-full"
                    onClick={() => setIsSessionModalOpen(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Primeira Sessão
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            // Sessions list for experiments with data
            <div className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Sessões</h2>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-2"
                      onClick={exportAllSessionsToCSV}
                    >
                      <Download className="h-3.5 w-3.5" />
                      Exportar Todas
                    </Button>
                    <Button
                      size="sm"
                      className="gap-2"
                      onClick={() => setIsSessionModalOpen(true)}
                    >
                      <Plus className="h-4 w-4" />
                      Nova Sessão
                    </Button>
                  </div>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-3">
                  {/* Search */}
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Buscar por nome ou participante..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-9 py-1.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 rounded transition-colors"
                        title="Limpar busca"
                      >
                        <X className="h-3.5 w-3.5 text-slate-400" />
                      </button>
                    )}
                  </div>

                  {/* Hide Completed Toggle */}
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={hideCompleted}
                      onChange={(e) => setHideCompleted(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-2 focus:ring-slate-900 focus:ring-offset-0 cursor-pointer"
                    />
                    <span className="font-medium">Ocultar concluídas</span>
                  </label>
                </div>

                {/* Active filters indicator */}
                {(searchQuery || hideCompleted) && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs text-slate-500">
                      {filteredSessions.length} de {mockSessions.length} sessões
                    </span>
                    {(searchQuery || hideCompleted) && (
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setHideCompleted(false);
                        }}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Limpar filtros
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Running Sessions - Card format */}
              {runningSessions.length > 0 && (
                <div className="bg-white">
                  <div className="px-6 py-3 bg-amber-50 border-b border-amber-100">
                    <h3 className="text-xs font-semibold text-amber-900 uppercase tracking-wide">Em Execução</h3>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {runningSessions.map((session) => (
                      <RunningSessionCard 
                        key={session.id} 
                        session={session} 
                        experimentId={id!} 
                        navigate={navigate}
                        formatDateTime={formatDateTime}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Scheduled Sessions - Compact list */}
              {scheduledSessions.length > 0 && (
                <div className="bg-white">
                  <div className="px-6 py-3 bg-blue-50 border-b border-blue-100">
                    <h3 className="text-xs font-semibold text-blue-900 uppercase tracking-wide">Agendadas</h3>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {scheduledSessions.map((session) => (
                      <CompactSessionRow 
                        key={session.id} 
                        session={session} 
                        experimentId={id!} 
                        navigate={navigate}
                        formatDateCompact={formatDateCompact}
                        getSessionStatusBadge={getSessionStatusBadge}
                        getSessionStatusLabel={getSessionStatusLabel}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Completed Sessions - Compact list */}
              {completedSessions.length > 0 && (
                <div className="bg-white">
                  <div className="px-6 py-3 bg-green-50 border-b border-green-100">
                    <h3 className="text-xs font-semibold text-green-900 uppercase tracking-wide">Concluídas</h3>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {completedSessions.map((session) => (
                      <CompactSessionRow 
                        key={session.id} 
                        session={session} 
                        experimentId={id!} 
                        navigate={navigate}
                        formatDateCompact={formatDateCompact}
                        getSessionStatusBadge={getSessionStatusBadge}
                        getSessionStatusLabel={getSessionStatusLabel}
                      />
                    ))}
                  </div>
                </div>
              )}

              {filteredSessions.length === 0 && mockSessions.length > 0 && (
                <div className="p-12 text-center bg-white">
                  <Search className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm text-slate-600 mb-2">Nenhuma sessão encontrada</p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setHideCompleted(false);
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Limpar filtros
                  </button>
                </div>
              )}

              {mockSessions.length === 0 && (
                <div className="p-12 text-center bg-white">
                  <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm text-slate-600">Nenhuma sessão criada ainda</p>
                </div>
              )}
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

// Running Session Card - Detailed view
function RunningSessionCard({ 
  session, 
  experimentId, 
  navigate,
  formatDateTime
}: { 
  session: any; 
  experimentId: string; 
  navigate: any;
  formatDateTime: (dateTime: string) => string;
}) {
  return (
    <div className="px-6 py-5 hover:bg-slate-50 transition-colors">
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1 min-w-0 space-y-3">
          {/* Header */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-1.5">{session.name}</h4>
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {formatDateTime(session.scheduledDate)}
            </p>
          </div>
          
          {/* Participants - Dupla Format */}
          <div className="flex items-center text-sm">
            <span className="font-medium text-slate-700 w-28 flex-shrink-0">Dupla:</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-slate-900 font-medium">{session.participant1.code}</span>
              </span>
              <span className="text-slate-400">—</span>
              <span className="inline-flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-slate-900 font-medium">{session.participant2.code}</span>
              </span>
            </div>
          </div>

          {/* Current Condition */}
          {session.currentCondition && (
            <div className="flex items-center text-sm">
              <span className="font-medium text-slate-700 w-28 flex-shrink-0">Condição:</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-slate-900 text-white text-xs font-medium">
                {session.currentCondition}
              </span>
            </div>
          )}

          {/* Duration */}
          {session.duration && (
            <div className="flex items-center text-sm">
              <span className="font-medium text-slate-700 w-28 flex-shrink-0">Duração:</span>
              <span className="text-slate-900 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-amber-600" />
                <span className="font-semibold">{session.duration}</span> min
              </span>
            </div>
          )}

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center text-sm">
              <span className="font-medium text-slate-700 w-28 flex-shrink-0">Progresso:</span>
              <div className="flex-1 flex items-center justify-between min-w-0">
                <span className="text-slate-700">
                  Tentativa <span className="font-semibold text-slate-900">{session.currentTrial}</span> de <span className="font-semibold">64</span>
                </span>
                <span className="text-slate-500 font-semibold ml-4">{Math.round((session.currentTrial / 64) * 100)}%</span>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-28 flex-shrink-0"></div>
              <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden min-w-0">
                <div
                  className="h-full bg-blue-500 transition-all duration-300 ease-out"
                  style={{ width: `${(session.currentTrial / 64) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
        
        <Button
          size="sm"
          className="gap-2 flex-shrink-0"
          onClick={() =>
            navigate(`/researcher/experiments/${experimentId}/sessions/${session.id}/monitor`)
          }
        >
          <Monitor className="h-3.5 w-3.5" />
          Acompanhar
        </Button>
      </div>
    </div>
  );
}

// Compact Session Row - For scheduled and completed sessions
function CompactSessionRow({ 
  session, 
  experimentId, 
  navigate,
  formatDateCompact,
  getSessionStatusBadge,
  getSessionStatusLabel
}: { 
  session: any; 
  experimentId: string; 
  navigate: any;
  formatDateCompact: (dateTime: string) => string;
  getSessionStatusBadge: (status: string) => string;
  getSessionStatusLabel: (status: string) => string;
}) {
  const exportSessionToCSV = (session: any, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const csvData = [
      ['Campo', 'Valor'],
      ['Nome da Sessão', session.name],
      ['Data/Horário', new Date(session.scheduledDate).toLocaleString('pt-BR')],
      ['Status', getSessionStatusLabel(session.status)],
      ['Progresso', `${session.currentTrial}/64 tentativas`],
      ['Condição Atual', session.currentCondition || 'N/A'],
      [''],
      ['Participante 1 - Código', session.participant1.code],
      ['Participante 1 - Nome', session.participant1.name],
      ['Participante 1 - Status', session.participant1.status],
      [''],
      ['Participante 2 - Código', session.participant2.code],
      ['Participante 2 - Nome', session.participant2.name],
      ['Participante 2 - Status', session.participant2.status],
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `sessao-${session.id}-${session.name.replace(/\s+/g, '-')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="px-6 py-4 hover:bg-slate-50 transition-colors">
      <div className="flex items-center gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1.5">
            <h4 className="font-medium text-slate-900">{session.name}</h4>
            <span className="text-xs text-slate-500">
              {formatDateCompact(session.scheduledDate)}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-600 font-medium">
              {session.participant1.code} — {session.participant2.code}
            </span>
            <span className="text-slate-300">•</span>
            <span
              className={cn(
                "inline-flex items-center px-2 py-0.5 rounded-full font-medium border",
                getSessionStatusBadge(session.status)
              )}
            >
              {getSessionStatusLabel(session.status)}
            </span>
            {session.status === "Completed" && session.duration && (
              <>
                <span className="text-slate-300">•</span>
                <span className="flex items-center gap-1 text-slate-600">
                  <Clock className="h-3 w-3" />
                  {session.duration} min
                </span>
              </>
            )}
            {session.status === "Scheduled" && session.estimatedDuration && (
              <>
                <span className="text-slate-300">•</span>
                <span className="flex items-center gap-1 text-slate-500">
                  <Clock className="h-3 w-3" />
                  ~{session.estimatedDuration} min
                </span>
              </>
            )}
            {session.status === "Completed" && (
              <>
                <span className="text-slate-300">•</span>
                <span className="flex items-center gap-1 text-green-700 font-medium">
                  <Check className="h-3 w-3" />
                  64/64 tentativas
                </span>
              </>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Show download button only for completed sessions */}
          {session.status === "Completed" && (
            <Button
              size="sm"
              variant="ghost"
              className="gap-1 flex-shrink-0 h-8 px-2 hover:bg-slate-100"
              onClick={(e) => exportSessionToCSV(session, e)}
              title="Exportar sessão"
            >
              <Download className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 flex-shrink-0"
            onClick={() =>
              navigate(`/researcher/experiments/${experimentId}/sessions/${session.id}/monitor`)
            }
          >
            Ver
            <ChevronRight className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}