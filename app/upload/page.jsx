"use client";

import { useState } from "react";

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleUpload(e) {
    e.preventDefault();

    if (!file) {
      setMsg("Selecione um arquivo primeiro.");
      return;
    }

    setLoading(true);
    setMsg("");

    const formData = new FormData();
    formData.append("file", file);

    // 1️⃣ Envia o arquivo para o Next.js (que envia pro Supabase)
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (!data.publicUrl) {
      setLoading(false);
      setMsg("Erro ao fazer upload.");
      return;
    }

    setMsg("Upload realizado! Processando no backend...");
    
    // 2️⃣ Envia a URL do arquivo ao backend Python
    const pythonResponse = await fetch("http://localhost:8000/processar", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url: data.publicUrl,   // ← exatamente como o FastAPI espera
      }),
    });

    const pythonData = await pythonResponse.json();

    console.log("Resposta do backend Python:", pythonData);

    setLoading(false);
    setMsg("Arquivo enviado e processado com sucesso!");
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0d0d0f] px-4">
      <div className="bg-[#1a1a1d] shadow-2xl rounded-2xl p-10 w-full max-w-md border border-gray-800">
        
        <h1 className="text-3xl font-semibold text-gray-100 text-center mb-6">
          Upload de Arquivo
        </h1>

        <p className="text-gray-400 text-center mb-8 text-sm">
          Envie sua base para gerar o dashboard automaticamente
        </p>

        <form onSubmit={handleUpload} className="space-y-6">

          <div className="flex flex-col">
            <label className="font-medium text-gray-300 mb-2">
              Selecione o Arquivo:
            </label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              className="block w-full text-gray-200 border border-gray-700 rounded-lg p-3 cursor-pointer bg-[#111113] hover:bg-[#161618] transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl text-white font-semibold transition-all duration-300 ${
              loading
                ? "bg-gray-700 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-900/40"
            }`}
          >
            {loading ? "Enviando..." : "Enviar Arquivo"}
          </button>

        </form>

        {msg && (
          <p className="text-center text-sm font-medium text-green-500 mt-6">
            {msg}
          </p>
        )}
      </div>
    </div>
  );
}
