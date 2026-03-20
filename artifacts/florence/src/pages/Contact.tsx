import { AppLayout } from "@/components/layout/AppLayout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useSubmitContact } from "@workspace/api-client-react"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useToast } from "@/hooks/use-toast"
import { MapPin, Phone, Mail } from "lucide-react"

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  subject: z.string().min(2),
  message: z.string().min(10)
})

async function fetchSettings() {
  const res = await fetch("/api/settings")
  if (!res.ok) throw new Error("Failed")
  return res.json()
}

export default function Contact() {
  const { toast } = useToast()
  const contactMutation = useSubmitContact()

  const { data: settings } = useQuery({
    queryKey: ["public-settings"],
    queryFn: fetchSettings,
    staleTime: 5 * 60 * 1000,
  })

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema)
  })

  const onSubmit = (data: z.infer<typeof schema>) => {
    contactMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Message Sent", description: "We will get back to you shortly." })
        form.reset()
      }
    })
  }

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">Contact Us</h1>
          <p className="text-lg text-muted-foreground">Reach out to discuss new projects, press inquiries, or partnership opportunities.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-card border border-border p-8 rounded-2xl">
              <h3 className="text-xl font-display font-bold mb-6 border-b border-border pb-4">Our Office</h3>
              <ul className="space-y-6">
                <li className="flex items-start gap-4">
                  <MapPin className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-foreground block mb-1">Address</span>
                    <span className="text-muted-foreground text-sm">{settings?.companyAddress ?? "Westlands, Nairobi, Kenya"}</span>
                  </div>
                </li>
                <li className="flex items-center gap-4">
                  <Phone className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <span className="font-semibold text-foreground block mb-1">Phone</span>
                    <a href={`tel:${settings?.companyPhone}`} className="text-muted-foreground text-sm hover:text-primary transition-colors">
                      {settings?.companyPhone ?? "+254 700 000 000"}
                    </a>
                  </div>
                </li>
                <li className="flex items-center gap-4">
                  <Mail className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <span className="font-semibold text-foreground block mb-1">Email</span>
                    <a href={`mailto:${settings?.companyEmail}`} className="text-muted-foreground text-sm hover:text-primary transition-colors">
                      {settings?.companyEmail ?? "info@florencearchitecture.com"}
                    </a>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-2 bg-card border border-border p-8 sm:p-10 rounded-2xl shadow-xl">
            <h3 className="text-2xl font-display font-bold mb-6">Send a Message</h3>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name</label>
                  <Input {...form.register("name")} placeholder="Your name" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input type="email" {...form.register("email")} placeholder="your@email.com" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <Input {...form.register("subject")} placeholder="Project Inquiry" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <Textarea {...form.register("message")} placeholder="How can we help you?" className="min-h-[150px]" />
              </div>
              <Button type="submit" size="lg" className="w-full sm:w-auto" isLoading={contactMutation.isPending}>Send Message</Button>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
