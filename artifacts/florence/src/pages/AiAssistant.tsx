import { AppLayout } from "@/components/layout/AppLayout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAiChat, AiChatMessageConversationHistoryItem } from "@workspace/api-client-react"
import { useState, useRef, useEffect } from "react"
import { Send, Bot, User, Sparkles, Loader2 } from "lucide-react"
import { motion } from "framer-motion"

export default function AiAssistant() {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<AiChatMessageConversationHistoryItem[]>([
    { role: "assistant", content: "Welcome to Florence Architecture. I am your AI assistant. How can I help you today regarding our design services, portfolio, or consultation process?" }
  ])
  
  const scrollRef = useRef<HTMLDivElement>(null)
  const chatMutation = useAiChat()

  const suggestedPrompts = [
    "What services do you offer?",
    "How do I book a consultation?",
    "Tell me about your sustainable practices",
    "What payment options do you accept?"
  ]

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, chatMutation.isPending])

  const handleSend = (text: string) => {
    if (!text.trim() || chatMutation.isPending) return;

    const userMsg = { role: "user", content: text };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput("");

    chatMutation.mutate(
      { data: { message: text, conversationHistory: messages } },
      {
        onSuccess: (data) => {
          setMessages([...newHistory, { role: "assistant", content: data.reply }]);
        },
        onError: () => {
          setMessages([...newHistory, { role: "assistant", content: "I'm sorry, I'm having trouble connecting right now. Please try again later." }]);
        }
      }
    );
  }

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-4 py-8 h-[calc(100vh-80px)] flex flex-col md:flex-row gap-6">
        
        {/* Sidebar */}
        <div className="w-full md:w-80 flex flex-col gap-6">
          <Card className="p-6 bg-card/50 backdrop-blur border-border/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <Sparkles className="text-primary-foreground h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display font-bold">Florence AI</h3>
                <p className="text-xs text-muted-foreground">Always Online</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Our AI is trained on our architectural principles, portfolio data, and service offerings to give you immediate answers.
            </p>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Suggested Prompts</h4>
            <div className="space-y-2">
              {suggestedPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(prompt)}
                  className="w-full text-left text-sm p-3 rounded-md bg-background border border-border/50 hover:border-primary/50 hover:text-primary transition-colors text-muted-foreground"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Chat Area */}
        <Card className="flex-1 flex flex-col overflow-hidden bg-card/30 border-border/50 backdrop-blur-sm">
          <ScrollArea className="flex-1 p-6" ref={scrollRef}>
            <div className="space-y-6">
              {messages.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i} 
                  className={`flex gap-4 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0 mt-1">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                  )}
                  <div className={`max-w-[80%] rounded-2xl p-4 ${
                    msg.role === "user" 
                      ? "bg-primary text-primary-foreground rounded-tr-sm shadow-[0_4px_14px_rgba(212,175,55,0.2)]" 
                      : "bg-background border border-border rounded-tl-sm shadow-md text-foreground"
                  }`}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  {msg.role === "user" && (
                    <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center shrink-0 mt-1">
                      <User className="w-4 h-4 text-muted-foreground" />
                    </div>
                  )}
                </motion.div>
              ))}
              
              {chatMutation.isPending && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0">
                    <Loader2 className="w-4 h-4 text-primary animate-spin" />
                  </div>
                  <div className="bg-background border border-border rounded-2xl rounded-tl-sm p-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </motion.div>
              )}
            </div>
          </ScrollArea>
          
          <div className="p-4 border-t border-border bg-background/50">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
              className="flex gap-3"
            >
              <Input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about our architecture services..."
                className="bg-card h-12"
                disabled={chatMutation.isPending}
              />
              <Button type="submit" size="icon" className="h-12 w-12 shrink-0" disabled={!input.trim() || chatMutation.isPending}>
                <Send className="w-5 h-5" />
              </Button>
            </form>
          </div>
        </Card>

      </div>
    </AppLayout>
  )
}
