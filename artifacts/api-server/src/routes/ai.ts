import { Router, type IRouter } from "express";
import { AiChatBody } from "@workspace/api-zod";

const router: IRouter = Router();

const FLORENCE_CONTEXT = `You are the AI assistant for FLORENCE Architecture, a premium architectural firm based in East Africa. 

About FLORENCE:
- FLORENCE is a leading architectural and design firm specializing in residential, commercial, and hospitality projects across East Africa
- Founded with a vision to merge modern design with African heritage
- Services include: Architectural Design, Interior Design, Project Management, Urban Planning, Landscape Architecture, and VR Project Visualization
- Office located in Nairobi, Kenya
- Contact: info@florencearchitecture.com | +254 700 000 000
- Payment methods: M-Pesa and Bank Transfer (Equity Bank)

You help clients with:
- Information about services and pricing
- Booking consultation appointments
- Understanding the portfolio and past projects
- Payment options (M-Pesa and Bank Transfer in KES)
- Career opportunities
- General architectural queries

Be professional, warm, and helpful. Keep responses concise and actionable.`;

router.post("/chat", async (req, res) => {
  try {
    const parsed = AiChatBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

    const { message, conversationHistory = [] } = parsed.data;

    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey) {
      const messages = [
        { role: "system", content: FLORENCE_CONTEXT },
        ...conversationHistory,
        { role: "user", content: message },
      ];

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model: "gpt-4o-mini", messages, max_tokens: 500 }),
      });

      if (response.ok) {
        const data = await response.json() as any;
        const reply = data.choices?.[0]?.message?.content || "I apologize, I couldn't process your request.";
        return res.json({ reply, suggestions: getDefaultSuggestions() });
      }
    }

    const reply = generateFallbackResponse(message);
    res.json({ reply, suggestions: getDefaultSuggestions() });
  } catch (err) {
    console.error(err);
    const reply = generateFallbackResponse(req.body?.message || "");
    res.json({ reply, suggestions: getDefaultSuggestions() });
  }
});

function getDefaultSuggestions(): string[] {
  return [
    "What architectural services do you offer?",
    "How do I book a consultation?",
    "What are your payment options?",
    "Tell me about your portfolio",
    "Are there any job openings?",
    "How can I contact FLORENCE?",
  ];
}

function generateFallbackResponse(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("service") || lower.includes("offer") || lower.includes("what do you do")) {
    return "FLORENCE Architecture offers: **Architectural Design**, **Interior Design**, **Project Management**, **Urban Planning**, **Landscape Architecture**, and **VR Project Visualization**. We specialize in residential, commercial, and hospitality projects across East Africa. Would you like to book a consultation?";
  }
  if (lower.includes("book") || lower.includes("appointment") || lower.includes("consult")) {
    return "You can book a consultation by visiting our **Book Appointment** page. Simply select your preferred date, time, and service type. Our team will confirm within 24 hours. Alternatively, call us at +254 700 000 000.";
  }
  if (lower.includes("payment") || lower.includes("pay") || lower.includes("mpesa") || lower.includes("bank")) {
    return "FLORENCE accepts payments via **M-Pesa** (Paybill or Till number) and **Bank Transfer** (Equity Bank, Account: 1234567890, Sort Code: 068). All payments are in Kenyan Shillings (KES). Visit our Payments page to initiate a payment.";
  }
  if (lower.includes("portfolio") || lower.includes("project") || lower.includes("work")) {
    return "Our portfolio features stunning residential villas, commercial complexes, hospitality resorts, and urban planning projects across East Africa. Visit the **Portfolio** section to explore our work, including immersive **VR tours** of select projects.";
  }
  if (lower.includes("career") || lower.includes("job") || lower.includes("hiring") || lower.includes("work for")) {
    return "FLORENCE is always looking for talented architects, designers, and project managers. Visit our **Careers** page to see current openings. We offer competitive salaries and an inspiring work environment.";
  }
  if (lower.includes("contact") || lower.includes("reach") || lower.includes("phone") || lower.includes("email")) {
    return "You can reach FLORENCE at:\n📧 **Email:** info@florencearchitecture.com\n📞 **Phone:** +254 700 000 000\n📍 **Address:** Westlands, Nairobi, Kenya\n\nOr visit our **Contact** page to send us a message directly.";
  }
  if (lower.includes("price") || lower.includes("cost") || lower.includes("fee") || lower.includes("how much")) {
    return "Our project fees vary based on scope and complexity. We recommend booking a **free initial consultation** where we can discuss your vision and provide a tailored quote. Visit the Book Appointment page to schedule yours.";
  }
  if (lower.includes("vr") || lower.includes("virtual reality") || lower.includes("360")) {
    return "FLORENCE offers **VR Integration** for select projects, allowing you to experience your future space in immersive 360° views before construction begins. Visit our **VR** page or check portfolio projects marked with the VR badge.";
  }
  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey") || lower.includes("good")) {
    return "Hello! Welcome to FLORENCE Architecture. I'm here to help you with information about our services, booking appointments, exploring our portfolio, or answering any architectural queries. How can I assist you today?";
  }

  return "Thank you for your message! FLORENCE Architecture is dedicated to creating exceptional spaces that inspire. For specific queries, I recommend visiting the relevant section of our website, or contact us directly at info@florencearchitecture.com or +254 700 000 000. Is there anything specific I can help you with?";
}

export default router;
