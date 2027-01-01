import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { SalesReport } from "./SalesReport.js";
import "./report.css";

const container = document.getElementById("root");
if (container === null) {
  throw new DOMException("embedded.html has no #root element", "NotFoundError");
}
createRoot(container).render(
  <StrictMode>
    <SalesReport />
  </StrictMode>,
);
