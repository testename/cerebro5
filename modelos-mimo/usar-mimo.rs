use reqwest;
use serde::{Deserialize, Serialize};
use std::error::Error;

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

const BASE_URL: &str = "https://opengateway.gitlawb.com/v1/xiaomi-mimo/chat/completions";

async fn perguntar(mensagem: &str, modelo: &str) -> Result<String, Box<dyn Error>> {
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
        .header("Authorization", "Bearer qualquer")
        .json(&request)
        .send()
        .await?;

    let chat_response: ChatResponse = response.json().await?;

    Ok(chat_response.choices[0].message.content.clone())
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let resposta = perguntar("Olá! Quem é você?", "mimo-v2.5-pro").await?;
    println!("{}", resposta);

    Ok(())
}
