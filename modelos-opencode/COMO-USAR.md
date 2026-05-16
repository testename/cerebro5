# Como Usar os Modelos OpenCode em Outro Programa

## Pré-requisito

Obtenha sua chave Zen gratuita em **https://opencode.ai/auth** e exporte:

```bash
export OPENCODE_ZEN_KEY="sua_chave_aqui"
```

---

## Python (com OpenAI SDK)

```bash
pip install openai
```

```python
from openai import OpenAI
import os

client = OpenAI(
    api_key=os.environ["OPENCODE_ZEN_KEY"],
    base_url="https://opencode.ai/zen/v1"
)

response = client.chat.completions.create(
    model="kimi-k2.5-free",
    messages=[{"role": "user", "content": "Sua pergunta aqui"}]
)

print(response.choices[0].message.content)
```

---

## Python (com requests)

```python
import requests
import os

response = requests.post(
    "https://opencode.ai/zen/v1/chat/completions",
    headers={
        "Content-Type": "application/json",
        "Authorization": f"Bearer {os.environ['OPENCODE_ZEN_KEY']}"
    },
    json={
        "model": "kimi-k2.5-free",
        "messages": [{"role": "user", "content": "Sua pergunta aqui"}]
    }
)

print(response.json()["choices"][0]["message"]["content"])
```

---

## JavaScript / Node.js

```javascript
const response = await fetch("https://opencode.ai/zen/v1/chat/completions", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENCODE_ZEN_KEY}`
    },
    body: JSON.stringify({
        model: "kimi-k2.5-free",
        messages: [{ role: "user", content: "Sua pergunta aqui" }]
    })
});

const data = await response.json();
console.log(data.choices[0].message.content);
```

---

## Rust

**Cargo.toml:**
```toml
[dependencies]
reqwest = { version = "0.12", features = ["json"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
tokio = { version = "1", features = ["full"] }
```

**src/main.rs:**
```rust
use reqwest;
use serde::{Deserialize, Serialize};
use std::env;

#[derive(Serialize)]
struct ChatRequest {
    model: String,
    messages: Vec<Message>,
}

#[derive(Serialize)]
struct Message {
    role: String,
    content: String,
}

#[derive(Deserialize)]
struct ChatResponse {
    choices: Vec<Choice>,
}

#[derive(Deserialize)]
struct Choice {
    message: ResponseMessage,
}

#[derive(Deserialize)]
struct ResponseMessage {
    content: String,
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api_key = env::var("OPENCODE_ZEN_KEY")
        .expect("Defina OPENCODE_ZEN_KEY");

    let client = reqwest::Client::new();

    let request = ChatRequest {
        model: "kimi-k2.5-free".to_string(),
        messages: vec![Message {
            role: "user".to_string(),
            content: "Sua pergunta aqui".to_string(),
        }],
    };

    let response = client
        .post("https://opencode.ai/zen/v1/chat/completions")
        .header("Content-Type", "application/json")
        .header("Authorization", format!("Bearer {}", api_key))
        .json(&request)
        .send()
        .await?;

    let chat_response: ChatResponse = response.json().await?;
    println!("{}", chat_response.choices[0].message.content);

    Ok(())
}
```

---

## cURL

```bash
export OPENCODE_ZEN_KEY="sua_chave_aqui"

curl -X POST "https://opencode.ai/zen/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENCODE_ZEN_KEY" \
  -d '{"model":"kimi-k2.5-free","messages":[{"role":"user","content":"Olá"}]}'
```

---

## Modelos Disponíveis

| Modelo | ID | Contexto | Destaque |
|--------|-----|----------|----------|
| Big Pickle | `big-pickle` | 128K tokens | Modelo atual do chat |
| Kimi K2.5 Free | `kimi-k2.5-free` | 256K tokens | Reasoning, recomendado |
| GLM-5 Free | `glm-5-free` | 128K tokens | Reasoning, excelente PT/BR |
| MiniMax M2.7 Free | `minimax-m2.7-free` | 200K tokens | Contexto grande |
| GPT-5 Nano | `gpt-5-nano` | 128K tokens | Leve e rápido |
| Nemotron 3 Super Free | `nemotron-3-super-free` | 204K tokens | Reasoning, NVIDIA |

---

## Perguntas Frequentes

**Preciso de chave API?**
Sim. Obtenha sua chave Zen gratuita em https://opencode.ai/auth.

**Funciona offline?**
Não. Precisa de internet para acessar o servidor.

**Qual modelo usar?**
- Código complexo → `kimi-k2.5-free`
- Uso geral → `glm-5-free`
- Rápido → `gpt-5-nano`
- Contexto grande → `minimax-m2.7-free`
- Reasoning avançado → `nemotron-3-super-free`
- Modelo atual (big-pickle) → `big-pickle`
