import React from "react";
import { Link } from "react-router-dom";

export default function NavBar(){
  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur shadow">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-white font-bold">AI</div>
        <div>
          <div className="text-lg font-bold">AI Travel Guide</div>
          <div className="text-xs text-gray-500">FAQ Companion & Trip Tools</div>
        </div>
      </div>
      <nav className="flex gap-4">
        <Link to="/" className="text-sm font-medium hover:text-indigo-600">Home</Link>
        <Link to="/chat" className="text-sm font-medium hover:text-indigo-600">Chat</Link>
        <Link to="/destinations" className="text-sm font-medium hover:text-indigo-600">Destinations</Link>
        <Link to="/expenses" className="text-sm font-medium hover:text-indigo-600">Expenses</Link>
      </nav>
    </header>
  )
}
