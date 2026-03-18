import { AppLayout } from "@/components/layout/AppLayout"
import { useRoute } from "wouter"
import { useGetProject } from "@workspace/api-client-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, MapPin, User, ArrowLeft, Cuboid } from "lucide-react"
import { Link } from "wouter"

export default function PortfolioDetail() {
  const [, params] = useRoute("/portfolio/:id")
  const projectId = params?.id ? parseInt(params.id) : 0
  
  const { data: project, isLoading } = useGetProject(projectId, {
    query: { enabled: !!projectId }
  })

  if (isLoading) {
    return (
      <AppLayout>
        <div className="max-w-7xl mx-auto px-4 py-20 flex justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </AppLayout>
    )
  }

  if (!project) return null

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link href="/portfolio" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to Portfolio
        </Link>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-border">
              <img 
                src={project.imageUrl} 
                alt={project.title}
                className="w-full aspect-[16/9] object-cover"
              />
            </div>
            
            <div>
              <div className="flex items-center gap-4 mb-4">
                <Badge variant="outline" className="text-primary border-primary/30 uppercase tracking-widest">{project.category}</Badge>
                {project.featured && <Badge>Featured</Badge>}
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">{project.title}</h1>
              <div className="prose prose-invert prose-lg max-w-none text-muted-foreground">
                <p>{project.description}</p>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                </p>
              </div>
            </div>
            
            {project.vrUrl && (
              <div className="bg-card border border-border p-8 rounded-2xl flex flex-col items-center text-center">
                <Cuboid className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-2xl font-display font-bold mb-2">Immersive VR Experience</h3>
                <p className="text-muted-foreground mb-6 max-w-md">Step inside this architectural masterpiece before it's even built using our cutting-edge WebVR integration.</p>
                <Link href="/vr">
                  <Button size="lg" className="w-full sm:w-auto"><Cuboid className="w-4 h-4 mr-2" /> Launch VR Viewer</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <div className="bg-card border border-border rounded-2xl p-8 sticky top-24 shadow-xl">
              <h3 className="font-display text-xl font-bold mb-6 border-b border-border pb-4">Project Details</h3>
              
              <ul className="space-y-6">
                <li className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <span className="block text-sm text-muted-foreground mb-1">Client</span>
                    <span className="font-medium text-foreground">{project.client || "Confidential"}</span>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <span className="block text-sm text-muted-foreground mb-1">Location</span>
                    <span className="font-medium text-foreground">{project.location || "Nairobi, Kenya"}</span>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <span className="block text-sm text-muted-foreground mb-1">Completion Year</span>
                    <span className="font-medium text-foreground">{project.completionYear || "In Progress"}</span>
                  </div>
                </li>
              </ul>
              
              <div className="mt-8 pt-8 border-t border-border">
                <h4 className="text-sm font-medium mb-4 text-muted-foreground text-center">Interested in a similar project?</h4>
                <Link href="/book">
                  <Button className="w-full">Book a Consultation</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
