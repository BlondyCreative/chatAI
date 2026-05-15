import { Routes, Route } from "react-router-dom";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import Login from "./login.jsx";
import App from "./App.jsx";
import Register from "./register.jsx";

import Settings from "./setting.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/app" element={<App />} />
        <Route path="/setting" element={<Settings />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
