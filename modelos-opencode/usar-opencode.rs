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

const BASE_URL: &str = "https://opencode.ai/zen/v1/chat/completions";

async fn perguntar(mensagem: &str, modelo: &str) -> Result<String, Box<dyn std::error::Error>> {
    let api_key = env::var("OPENCODE_ZEN_KEY")
        .expect("Defina a variável OPENCODE_ZEN_KEY");

    let client = reqwest::Client::new();

    let request = ChatRequest {
        model: modelo.to_string(),
        messages: vec![Message {
            role: "user".to_string(),
            content: mensagem.to_string(),
        }],
    };

    let response = client
        .post(BASE_URL)
        .header("Content-Type", "application/json")
        .header("Authorization", format!("Bearer {}", api_key))
        .json(&request)
        .send()
        .await?;

    let chat_response: ChatResponse = response.json().await?;

    Ok(chat_response.choices[0].message.content.clone())
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let resposta = perguntar("Olá! Quem é você?", "kimi-k2.5-free").await?;
    println!("{}", resposta);

    Ok(())
}
