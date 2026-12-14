import { createRoot } from "react-dom/client";
import { Game } from "../app/game";
import "../app/globals.css";
import "../app/dojo.css";
import "../app/board.css";

const root = document.getElementById("root");
if (!root) throw new Error("Chicken Ninja root element is missing");
createRoot(root).render(<Game />);
