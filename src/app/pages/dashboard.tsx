import { Button } from "../components/button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { ExperimentsTable } from "../components/experiments-table";
import { Experiment } from "../components/experiment-card";
import { EmptyState } from "../components/empty-state";
import { SearchFilterBar } from "../components/search-filter-bar";
import { useState } from "react";

// Mock data for demonstration
const mockExperiments: Experiment[] = [
  {
    id: "1",
    name: "Estudo de Punição Altruísta - TCC 2026",
    description:
      "Investigando como os participantes fazem escolhas de punição quando confrontados com distribuições injustas de recursos. Protocolo com 64 tentativas (4 condições × 16 tentativas).",
    status: "Active",
    lastModified: "há 2 horas",
    participants: 24,
  },
  {
    id: "2",
    name: "Fairness Game - Grupo Controle",
    description:
      "Experimento de controle para avaliar comportamento de justiça distributiva em diferentes contextos sociais. Sequência ACAB com 64 tentativas.",
    status: "Active",
    lastModified: "há 1 dia",
    participants: 18,
  },
  {
    id: "3",
    name: "Punição Terceira Parte - Piloto",
    description:
      "Estudo piloto explorando punição de terceira parte em cenários de distribuição injusta. Protocolo simplificado para validação.",
    status: "Draft",
    lastModified: "há 3 dias",
    participants: 0,
  },
  {
    id: "4",
    name: "Altruísmo Competitivo - Fase 1",
    description:
      "Primeira fase investigando comportamento altruísta em contextos competitivos. Experimento concluído com análise em andamento.",
    status: "Finished",
    lastModified: "há 1 semana",
    participants: 45,
  },
  {
    id: "5",
    name: "Justiça Distributiva - Replicação",
    description:
      "Replicação de estudo clássico sobre preferências de justiça distributiva com protocolo atualizado. Sequência BCBC.",
    status: "Draft",
    lastModified: "há 5 dias",
    participants: 0,
  },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const [experiments, setExperiments] = useState<Experiment[]>(mockExperiments);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const handleCreateExperiment = () => {
    navigate("/researcher/experiments/new");
  };

  const handleOpenExperiment = (id: string) => {
    navigate(`/researcher/experiments/${id}`);
  };

  const handleEditExperiment = (id: string) => {
    console.log(`Editing experiment ${id}`);
  };

  const handleDuplicateExperiment = (id: string) => {
    console.log(`Duplicating experiment ${id}`);
  };

  const handleArchiveExperiment = (id: string) => {
    console.log(`Archiving experiment ${id}`);
  };

  const handleDeleteExperiment = (id: string) => {
    setExperiments(experiments.filter((exp) => exp.id !== id));
  };

  // Filter experiments based on search and status
  const filteredExperiments = experiments.filter((experiment) => {
    const matchesSearch =
      experiment.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      experiment.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || experiment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <main className="flex-1 p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-semibold text-slate-900">Experimentos</h1>
              <p className="text-sm text-slate-500 mt-1">
                Gerencie e monitore seus experimentos de pesquisa
              </p>
            </div>
            <Button onClick={handleCreateExperiment} className="w-full sm:w-auto">
              <Plus className="w-4 h-4" />
              Criar Experimento
            </Button>
          </div>

          <SearchFilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
          />
        </div>

        {filteredExperiments.length === 0 ? (
          searchQuery || statusFilter !== "all" ? (
            <div className="text-center py-12">
              <p className="text-slate-500 mb-4">Nenhum experimento corresponde aos seus critérios de busca</p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
              >
                Limpar filtros
              </Button>
            </div>
          ) : (
            <EmptyState onCreateExperiment={handleCreateExperiment} />
          )
        ) : (
          <>
            <div className="text-sm text-slate-500 mb-4">
              {filteredExperiments.length}{" "}
              {filteredExperiments.length === 1 ? "experimento" : "experimentos"}
            </div>
            <ExperimentsTable
              experiments={filteredExperiments}
              onOpen={handleOpenExperiment}
              onEdit={handleEditExperiment}
              onDuplicate={handleDuplicateExperiment}
              onArchive={handleArchiveExperiment}
              onDelete={handleDeleteExperiment}
            />
          </>
        )}
      </div>
    </main>
  );
}