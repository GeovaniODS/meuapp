import pandas as pd
import requests
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uuid

app = FastAPI()

# Permitir acesso do Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # coloque o domínio do seu site quando publicar
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/processar")
async def processar_arquivo(data: dict):
    file_url = data["url"]

    # Baixar arquivo do Supabase
    r = requests.get(file_url)
    if r.status_code != 200:
        return {"erro": "Não foi possível baixar o arquivo"}

    # Salvar temporariamente
    filename = f"temp-{uuid.uuid4()}.xlsx"
    with open(filename, "wb") as f:
        f.write(r.content)

    # Ler com pandas
    df = pd.read_excel(filename)

    # Exemplo de processamento
    resultado = {
        "linhas": len(df),
        "colunas": list(df.columns),
        "primeiras_linhas": df.head(10).to_dict(),
    }

    return {"sucesso": True, "resultado": resultado}
