import React from "react";
import { useNavigate } from "react-router-dom";

export default function Home(){
  const nav = useNavigate();
  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center px-6">
      <h1 className="text-4xl md:text-5xl font-extrabold text-center">AI Travel Guide & FAQ Companion</h1>
      <p className="mt-4 text-gray-600 text-center max-w-xl">Instant itineraries, smart FAQs and tools — built for your internship.</p>
      <div className="mt-6 flex gap-4">
        <button onClick={()=>nav('/chat')} className="px-6 py-3 rounded-full bg-indigo-600 text-white shadow">Start Chat</button>
        <button onClick={()=>nav('/destinations')} className="px-6 py-3 rounded-full bg-white border">Explore Destinations</button>
      </div>
    </main>
  );
}
