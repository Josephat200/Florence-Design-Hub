import { AppLayout } from "@/components/layout/AppLayout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useBookAppointment } from "@workspace/api-client-react"
import { useToast } from "@/hooks/use-toast"
import { Building2, Calendar, Clock } from "lucide-react"

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Valid phone required"),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  serviceType: z.string().min(1, "Service type is required"),
  message: z.string().optional(),
})

export default function Book() {
  const { toast } = useToast()
  const bookMutation = useBookAppointment()
  
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { serviceType: "consultation" }
  })

  const onSubmit = (data: z.infer<typeof schema>) => {
    bookMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Appointment Requested", description: "We will contact you shortly to confirm.", variant: "default" })
        form.reset()
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message || "Failed to book", variant: "destructive" })
      }
    })
  }

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          <div>
            <span className="text-primary font-semibold tracking-wider uppercase text-sm mb-4 block">Let's Connect</span>
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">Bring Your Vision To Life.</h1>
            <p className="text-muted-foreground text-lg mb-10">
              Schedule a private consultation with our lead architects. We'll discuss your requirements, site constraints, and aesthetic preferences to outline a roadmap for your project.
            </p>
            
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                  <Building2 className="text-primary w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-display font-bold mb-2">In-Person or Virtual</h3>
                  <p className="text-muted-foreground">Meet us at our Westlands office or schedule a secure video conference.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                  <Clock className="text-primary w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-display font-bold mb-2">Dedicated Attention</h3>
                  <p className="text-muted-foreground">Full 60-minute uninterrupted session to deep dive into your concept.</p>
                </div>
              </div>
            </div>
          </div>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm p-2 sm:p-4">
            <CardContent className="pt-6">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Full Name</label>
                    <Input {...form.register("name")} placeholder="John Doe" />
                    {form.formState.errors.name && <p className="text-destructive text-xs">{form.formState.errors.name.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input type="email" {...form.register("email")} placeholder="john@example.com" />
                    {form.formState.errors.email && <p className="text-destructive text-xs">{form.formState.errors.email.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Phone Number</label>
                  <Input {...form.register("phone")} placeholder="+254 700 000000" />
                  {form.formState.errors.phone && <p className="text-destructive text-xs">{form.formState.errors.phone.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Service Type</label>
                  <select 
                    {...form.register("serviceType")}
                    className="flex h-12 w-full rounded-sm border border-border bg-background/50 px-3 py-2 text-sm text-foreground shadow-inner focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/50"
                  >
                    <option value="consultation">Initial Consultation</option>
                    <option value="residential">Residential Architecture</option>
                    <option value="commercial">Commercial Space</option>
                    <option value="interior">Interior Design</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Preferred Date</label>
                    <div className="relative">
                      <Input type="date" {...form.register("date")} className="pl-10" />
                      <Calendar className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    </div>
                    {form.formState.errors.date && <p className="text-destructive text-xs">{form.formState.errors.date.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Preferred Time</label>
                    <div className="relative">
                      <Input type="time" {...form.register("time")} className="pl-10" />
                      <Clock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    </div>
                    {form.formState.errors.time && <p className="text-destructive text-xs">{form.formState.errors.time.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Additional Details</label>
                  <Textarea {...form.register("message")} placeholder="Tell us a brief about your project..." />
                </div>

                <Button type="submit" className="w-full" size="lg" isLoading={bookMutation.isPending}>
                  Request Appointment
                </Button>
              </form>
            </CardContent>
          </Card>

        </div>
      </div>
    </AppLayout>
  )
}
