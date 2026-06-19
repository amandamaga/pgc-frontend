import { Outlet } from "react-router";
import "../../styles/game-theme.css";

export function GameLayout() {
  return (
    <div className="h-dvh overflow-hidden flex flex-col" style={{ backgroundColor: "var(--game-bg)" }}>
      <Outlet />
    </div>
  );
}
