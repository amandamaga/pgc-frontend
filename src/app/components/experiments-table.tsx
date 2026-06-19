import { MoreVertical, Copy, Archive, Trash2 } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Experiment } from "./experiment-card";
import { cn } from "../lib/utils";

interface ExperimentsTableProps {
  experiments: Experiment[];
  onOpen: (id: string) => void;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ExperimentsTable({
  experiments,
  onOpen,
  onDuplicate,
  onArchive,
  onDelete,
}: ExperimentsTableProps) {
  const getStatusBadge = (status: string) => {
    const styles = {
      Active: "bg-green-50 text-green-700 border-green-200",
      Ativo: "bg-green-50 text-green-700 border-green-200",
      Draft: "bg-slate-50 text-slate-600 border-slate-200",
      Rascunho: "bg-slate-50 text-slate-600 border-slate-200",
      Finished: "bg-blue-50 text-blue-700 border-blue-200",
      Finalizado: "bg-blue-50 text-blue-700 border-blue-200",
    };
    return styles[status as keyof typeof styles] || styles.Draft;
  };

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Nome
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider hidden md:table-cell">
                Descrição
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider hidden sm:table-cell">
                Participantes
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider hidden lg:table-cell">
                Última Modificação
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {experiments.map((experiment) => (
              <tr
                key={experiment.id}
                className="hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => onOpen(experiment.id)}
              >
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-slate-900">
                    {experiment.name}
                  </div>
                </td>
                <td className="px-6 py-4 hidden md:table-cell">
                  <div className="text-sm text-slate-500 line-clamp-2 max-w-md">
                    {experiment.description}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
                      getStatusBadge(experiment.status)
                    )}
                  >
                    {experiment.status}
                  </span>
                </td>
                <td className="px-6 py-4 hidden sm:table-cell">
                  <div className="text-sm text-slate-900">{experiment.participants}</div>
                </td>
                <td className="px-6 py-4 hidden lg:table-cell">
                  <div className="text-sm text-slate-500">{experiment.lastModified}</div>
                </td>
                <td className="px-6 py-4 text-right">
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                      <button
                        className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-slate-100 transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="h-4 w-4 text-slate-500" />
                      </button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                      <DropdownMenu.Content
                        className="w-48 rounded-lg border border-slate-200 bg-white p-1 shadow-lg z-50"
                        align="end"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <DropdownMenu.Item
                          className="flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none hover:bg-slate-100 focus:bg-slate-100"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDuplicate(experiment.id);
                          }}
                        >
                          <Copy className="mr-2 h-4 w-4" />
                          <span>Duplicar</span>
                        </DropdownMenu.Item>
                        <DropdownMenu.Item
                          className="flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none hover:bg-slate-100 focus:bg-slate-100"
                          onClick={(e) => {
                            e.stopPropagation();
                            onArchive(experiment.id);
                          }}
                        >
                          <Archive className="mr-2 h-4 w-4" />
                          <span>Arquivar</span>
                        </DropdownMenu.Item>
                        <DropdownMenu.Separator className="h-px bg-slate-200 my-1" />
                        <DropdownMenu.Item
                          className="flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none hover:bg-slate-100 focus:bg-slate-100 text-red-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(experiment.id);
                          }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          <span>Excluir</span>
                        </DropdownMenu.Item>
                      </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                  </DropdownMenu.Root>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}