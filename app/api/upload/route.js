import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

// Conectar ao Supabase
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE
);

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json(
        { message: "Nenhum arquivo recebido." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Nome do arquivo
    const fileName = `${Date.now()}-${file.name}`;

    // Caminho onde será salvo (ex: uploads/arquivo.csv)
    const filePath = `uploads/${fileName}`;

    // Upload no Supabase Storage
    const { data, error } = await supabase.storage
      .from("arquivos")
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Erro ao salvar no Supabase.", error },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Upload realizado com sucesso!",
      path: data.path,
    });

  } catch (error) {
    console.error("Erro:", error);
    return NextResponse.json(
      { message: "Erro no servidor." },
      { status: 500 }
    );
  }
}
