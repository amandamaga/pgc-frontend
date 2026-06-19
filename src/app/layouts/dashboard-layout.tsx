import { Outlet, Link, useNavigate, useLocation } from "react-router";
import { FlaskConical, Settings, HelpCircle, LogOut, Users, Beaker } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { cn } from "../lib/utils";

export function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    // Mock logout - in real app, this would clear auth tokens
    navigate("/");
  };

  const isParticipantsPage = location.pathname === "/researcher/participants";

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="h-16 border-b border-slate-200 bg-white sticky top-0 z-10">
        <div className="h-full px-6 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-6">
            <Link to="/researcher" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center">
                <FlaskConical className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold text-slate-900">Hub de Pesquisa</span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <Link
                to="/researcher"
                className={cn(
                  "px-3 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-1.5",
                  !isParticipantsPage
                    ? "text-slate-900 bg-slate-100"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                <Beaker className="h-4 w-4" />
                Experimentos
              </Link>
              <Link
                to="/researcher/participants"
                className={cn(
                  "px-3 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-1.5",
                  isParticipantsPage
                    ? "text-slate-900 bg-slate-100"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                <Users className="h-4 w-4" />
                Participantes
              </Link>
            </nav>
          </div>

          {/* User Menu */}
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-50 transition-colors">
                <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-700 text-sm font-medium">
                  R
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-slate-900">Pesquisador</p>
                  <p className="text-xs text-slate-500">pesquisador@uni.br</p>
                </div>
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className="w-56 rounded-lg border border-slate-200 bg-white p-1 shadow-lg z-50"
                align="end"
                sideOffset={8}
              >
                <DropdownMenu.Item
                  className="flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none hover:bg-slate-100 focus:bg-slate-100"
                >
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Configurações</span>
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none hover:bg-slate-100 focus:bg-slate-100"
                >
                  <HelpCircle className="mr-2 h-4 w-4" />
                  <span>Ajuda</span>
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="h-px bg-slate-200 my-1" />
                <DropdownMenu.Item
                  onClick={handleLogout}
                  className="flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none hover:bg-slate-100 focus:bg-slate-100 text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sair</span>
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </header>

      {/* Main Content */}
      <Outlet />
    </div>
  );
}