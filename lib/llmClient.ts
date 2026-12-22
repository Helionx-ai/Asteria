export type LlmSettings = { provider:"ollama"|"openai_compat"|"kobold"|"ooba"; baseUrl:string; apiKey?:string; model:string };

export async function streamChat(settings:LlmSettings, messages:Array<{role:string;content:string}>, signal?:AbortSignal) {
  const ollama = settings.provider === "ollama";
  const url = ollama ? `${settings.baseUrl.replace(/\/$/,"")}/api/chat` : `${settings.baseUrl.replace(/\/$/,"")}/chat/completions`;
  const body = ollama
    ? {model:settings.model,messages,stream:true}
    : {model:settings.model,messages,stream:true};
  return fetch(url, {method:"POST",headers:{"content-type":"application/json",...(settings.apiKey ? {authorization:`Bearer ${settings.apiKey}`} : {})},body:JSON.stringify(body),signal});
}
