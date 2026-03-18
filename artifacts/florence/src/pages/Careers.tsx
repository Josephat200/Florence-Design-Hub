import { AppLayout } from "@/components/layout/AppLayout"
import { useListCareers } from "@workspace/api-client-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Briefcase } from "lucide-react"

export default function Careers() {
  const { data: careers = [], isLoading } = useListCareers()

  return (
    <AppLayout>
      <div className="bg-card py-24 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <span className="text-primary font-semibold tracking-widest uppercase text-sm mb-4 block">Join Our Studio</span>
          <h1 className="text-4xl md:text-6xl font-display font-bold mb-6">Shape the Future of Design</h1>
          <p className="text-muted-foreground text-lg mb-8">
            We are always looking for exceptional talent to join our collaborative, forward-thinking team.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-20">
        {isLoading ? (
          <div className="flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
        ) : careers.filter(c => c.isOpen).length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No open positions at the moment. Please check back later.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {careers.filter(c => c.isOpen).map((job) => (
              <Card key={job.id} className="border-border/50 hover:border-primary/50 transition-colors">
                <CardContent className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-2xl font-display font-bold">{job.title}</h3>
                      <Badge variant="outline" className="text-primary border-primary/30 uppercase">{job.type}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                      <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {job.department}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location}</span>
                    </div>
                    <p className="text-muted-foreground max-w-2xl line-clamp-2">{job.description}</p>
                  </div>
                  <div className="shrink-0">
                    <Button>Apply Now</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
