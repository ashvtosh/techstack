import React from "react";
import { Routes, Route } from "react-router-dom";
import NavBar from "./components/NavBar";
import Home from "./pages/Home";
import Chat from "./pages/Chat";
import Destinations from "./pages/Destinations";
import Expenses from "./pages/Expenses";

export default function App(){
  return (
    <div className="min-h-screen text-gray-800">
      <NavBar />
      <div className="max-w-6xl mx-auto p-6">
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/chat" element={<Chat/>} />
          <Route path="/destinations" element={<Destinations/>} />
          <Route path="/expenses" element={<Expenses/>} />
        </Routes>
      </div>
      <footer className="text-center p-4 text-sm text-gray-500">Built for internship — extend as needed.</footer>
    </div>
  );
}
