// src/multilingual.ts
// Multilingual support for Indian languages

export type SupportedLanguage = "kannada" | "hindi" | "english" | "tamil" | "telugu";

export function detectLanguage(text: string): SupportedLanguage {
  const lower = text.toLowerCase().trim();
  
  if (lower.startsWith("kn:") || lower.startsWith("kannada:")) return "kannada";
  if (lower.startsWith("hi:") || lower.startsWith("hindi:")) return "hindi";
  if (lower.startsWith("ta:") || lower.startsWith("tamil:")) return "tamil";
  if (lower.startsWith("te:") || lower.startsWith("telugu:")) return "telugu";
  if (lower.startsWith("en:") || lower.startsWith("english:")) return "english";
  
  if (/[\u0C80-\u0CFF]/.test(text)) return "kannada";
  if (/[\u0900-\u097F]/.test(text)) return "hindi";
  if (/[\u0B80-\u0BFF]/.test(text)) return "tamil";
  if (/[\u0C00-\u0C7F]/.test(text)) return "telugu";
  
  const kannadaKeywords = ["ಪಾಠ", "ಯೋಜನೆ", "ಪ್ರಶ್ನೆ", "ಶಿಕ್ಷಕ", "ವಿದ್ಯಾರ್ಥಿ", "ಶಾಲೆ", "ಅಧ್ಯಾಯ"];
  const hindiKeywords = ["पाठ", "योजना", "प्रश्न", "शिक्षक", "छात्र", "स्कूल", "अध्याय"];
  const tamilKeywords = ["பாடம்", "திட்டம்", "கேள்வி", "ஆசிரியர்", "மாணவர்", "பள்ளி", "அத்தியாயம்"];
  const teluguKeywords = ["పాఠం", "ప్రణాళిక", "ప్రశ్న", "ఉపాధ్యాయుడు", "విద్యార్థి", "పాఠశాల", "అధ్యాయం"];
  
  if (kannadaKeywords.some(k => lower.includes(k))) return "kannada";
  if (hindiKeywords.some(k => lower.includes(k))) return "hindi";
  if (tamilKeywords.some(k => lower.includes(k))) return "tamil";
  if (teluguKeywords.some(k => lower.includes(k))) return "telugu";
  
  return "english";
}

export async function translateToEnglish(
  text: string, 
  sourceLang: SupportedLanguage
): Promise<string> {
  if (sourceLang === "english") return text;
  console.log(`[TRANSLATE] ${sourceLang} -> english: "${text.substring(0, 50)}..."`);
  return `[${sourceLang}] ${text}`;
}

export async function translateFromEnglish(
  text: string, 
  targetLang: SupportedLanguage
): Promise<string> {
  if (targetLang === "english") return text;
  console.log(`[TRANSLATE] english -> ${targetLang}: "${text.substring(0, 50)}..."`);
  return text;
}

export function getLanguageName(lang: SupportedLanguage): string {
  const names: Record<SupportedLanguage, string> = {
    kannada: "Kannada",
    hindi: "Hindi",
    english: "English",
    tamil: "Tamil",
    telugu: "Telugu",
  };
  return names[lang];
}