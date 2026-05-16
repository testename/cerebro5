# Como Usar o MiMo em Outro Programa

## Resumo Rápido

**Copie o script da linguagem que você usa e execute. Pronto!**

Não precisa de chave API. Não precisa de configuração. Só funciona.

---

## Python

```bash
# Instalar dependência
pip install openai

# Executar
python usar-mimo.py
```

Ou copie este trecho no seu código:

```python
from openai import OpenAI

client = OpenAI(
    api_key="qualquer",
    base_url="https://opengateway.gitlawb.com/v1/xiaomi-mimo"
)

response = client.chat.completions.create(
    model="mimo-v2.5-pro",
    messages=[{"role": "user", "content": "Sua pergunta aqui"}]
)

print(response.choices[0].message.content)
```

---

## JavaScript / Node.js

```bash
# Executar (não precisa de npm install)
node usar-mimo.js
```

Ou copie este trecho no seu código:

```javascript
const response = await fetch("https://opengateway.gitlawb.com/v1/xiaomi-mimo/chat/completions", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer qualquer"
    },
    body: JSON.stringify({
        model: "mimo-v2.5-pro",
        messages: [{ role: "user", content: "Sua pergunta aqui" }]
    })
});

const data = await response.json();
console.log(data.choices[0].message.content);
```

---

## Rust

```bash
# Criar projeto (se não tiver)
cargo new mimo-test
cd mimo-test

# Copiar os arquivos usar-mimo.rs e Cargo.toml

# Executar
cargo run
```

Ou copie este trecho no seu `Cargo.toml`:

```toml
[dependencies]
reqwest = { version = "0.12", features = ["json"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
tokio = { version = "1", features = ["full"] }
```

E este código no `src/main.rs`:

```rust
use reqwest;
use serde::{Deserialize, Serialize};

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
    let client = reqwest::Client::new();

    let request = ChatRequest {
        model: "mimo-v2.5-pro".to_string(),
        messages: vec![Message {
            role: "user".to_string(),
            content: "Sua pergunta aqui".to_string(),
        }],
    };

    let response = client
        .post("https://opengateway.gitlawb.com/v1/xiaomi-mimo/chat/completions")
        .header("Content-Type", "application/json")
        .header("Authorization", "Bearer qualquer")
        .json(&request)
        .send()
        .await?;

    let chat_response: ChatResponse = response.json().await?;
    println!("{}", chat_response.choices[0].message.content);

    Ok(())
}
```

---

## cURL (qualquer linguagem)

```bash
bash usar-mimo.sh "mimo-v2.5-pro" "Sua pergunta aqui"
```

Ou diretamente:

```bash
curl -X POST "https://opengateway.gitlawb.com/v1/xiaomi-mimo/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer qualquer" \
  -d '{"model":"mimo-v2.5-pro","messages":[{"role":"user","content":"Olá"}]}'
```

---

## Modelos Disponíveis

| Modelo | ID | Contexto | Velocidade |
|--------|-----|----------|------------|
| MiMo V2.5 Pro | `mimo-v2.5-pro` | 1M tokens | Normal |
| MiMo V2 Pro | `mimo-v2-pro` | 1M tokens | Normal |
| MiMo V2.5 | `mimo-v2.5` | 1M tokens | Normal |
| MiMo V2 Omni | `mimo-v2-omni` | 256K tokens | Normal |
| MiMo V2 Flash | `mimo-v2-flash` | 256K tokens | Rápido |

---

## Perguntas Frequentes

**Preciso de chave API?**
Não. O Opengateway é gratuito e não requer autenticação.

**Funciona offline?**
Não. Precisa de internet para acessar o servidor.

**Posso usar em produção?**
Sim, mas verifique os termos de uso do Gitlawb Opengateway.

**Qual modelo usar?**
- Código complexo → `mimo-v2.5-pro`
- Uso geral → `mimo-v2-pro`
- Rápido → `mimo-v2-flash`
- Imagens → `mimo-v2-omni`
