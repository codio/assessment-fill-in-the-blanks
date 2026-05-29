import { createRoot } from "react-dom/client";
import Assessment from "./assessment";

const container = document.getElementById("app");
const root = createRoot(container)
root.render(<Assessment />);
