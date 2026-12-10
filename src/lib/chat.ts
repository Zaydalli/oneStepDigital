export const handoffUrl = "https://wa.me/252615894875";
export const welcome = "Salaan! Waxaan ahay kaaliyaha OneStep Digital. Maxaan kaa caawiyaa? Ha soo dirin password, xog lacag-bixin ama xog gaar ah.";
export const welcomeEn = "Hi! I\u2019m the OneStep Digital assistant. How can I help? Please don\u2019t send passwords, payment details or private information.";

// FAQ answers are only a fallback for when the Gemini assistant is unavailable.
// Keep in sync with the rate card, Pricing.tsx, Services.tsx and cloudflare/worker.js (KNOWLEDGE).
const packages = "• Basic: $69 bishii (6 naqshadood + 2 muuqaal duubis)\n• Standard: $99 bishii (8 naqshadood + 2 muuqaal duubis + 2 muuqaal AI)\n• Premium: $149 bishii (10 naqshadood + 3 muuqaal duubis + 3 muuqaal AI)\nXirmo kasta waxaa ku jira qorshaha nuxurka, maamulidda Facebook/Instagram/TikTok iyo warbixin bille ah.";

export const answers = {
  handoff: "Arrintan kooxda OneStep ayaa hubinaysa. Fadlan WhatsApp noogala xiriir; ha soo dirin password ama xogta kaarka. Farriin weli looma dirin kooxda.",
  prices: "Xirmooyinkayaga:\n" + packages + "\nAdeegyada dheeriga ah (website, apps, logo, munaasabado, ololayaasha Meta) qiimahoodu wuxuu ku xiran yahay shaqada.",
  digital: "Basic ($69 bishii): 6 naqshadood iyo 2 muuqaal oo duubis ah. Standard ($99 bishii): 8 naqshadood, 2 muuqaal duubis iyo 2 muuqaal AI. Dhammaan waxaa ku jira maamulka baraha bulshada iyo warbixin bille ah.",
  duubis: "Standard ($99 bishii): 8 naqshadood, 2 muuqaal duubis iyo 2 muuqaal AI. Premium ($149 bishii): 10 naqshadood, 3 muuqaal duubis iyo 3 muuqaal AI.",
  custom: "Adeegyada dheeriga ah: website-yada iyo apps, logo iyo aqoonsiga ganacsiga, duubista munaasabadaha, muuqaallo AI ah, ololayaasha Meta, QR menu, WhatsApp Business iyo Google Maps. Qiimaha waxaa lagu saleeyaa shaqada; WhatsApp nooga codso.",
  services: "OneStep waxay kuu samaysaa naqshado iyo muuqaallo xirfad leh, waxayna kuu maamushaa baraha bulshada iyo xayeysiisyada.\n" + packages,
  contact: "OneStep kala xiriir WhatsApp +252615894875 ama info@onestepdigital.co. Xaruntu waa Muqdisho.",
  greeting: "Wa alaykum salaam! Ku soo dhawoow OneStep Digital. Ma waxaad rabtaa inaad ogaato xirmooyinkayaga, qiimaha, mise inaad kooxda la hadasho?",
  other: "Su'aashan kooxda OneStep ayaa si fiican uga jawaabi karta. Fadlan WhatsApp +252615894875 noogu soo qor.",
} as const;
export type AnswerKey = keyof typeof answers;

export function faq(message: string): string | null {
  const text = message.toLowerCase();
  if (/refund|lacag[- ]?celin|lacag[- ]?bixin|cabasho|payment|invoice|password|access|balance|haraag/.test(text)) return answers.handoff;
  if (/qiim|price|cost|package|xirm|immisa/.test(text)) return answers.prices;
  if (/duubis|film|\breels?\b/.test(text)) return answers.duubis;
  if (/\bai\b|naqshad|design|\bdigital\b/.test(text)) return answers.digital;
  if (/website|\bapps?\b|logo|branding|meta ads|olole|munaasab|google maps|whatsapp business|\bqr\b|menu/.test(text)) return answers.custom;
  if (/adeeg|service|ma bixisaan/.test(text)) return answers.services;
  if (/xiriir|contact|email|la hadal qof|xarun/.test(text)) return answers.contact;
  return null;
}
