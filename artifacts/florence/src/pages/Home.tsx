import { AppLayout } from "@/components/layout/AppLayout"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Link } from "wouter"
import { motion } from "framer-motion"
import { useListProjects, useListClients } from "@workspace/api-client-react"
import { ArrowRight, Box, Compass, Building2 } from "lucide-react"

export default function Home() {
  const { data: projects = [] } = useListProjects({ featured: true });
  const { data: clients = [] } = useListClients();

  return (
    <AppLayout>
      {/* Hero Section */}
      <section className="relative h-[90vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-exterior.png`}
            alt="Luxury Architecture"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-transparent opacity-80" />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-3xl"
          >
            <span className="inline-block py-1 px-3 rounded-full bg-primary/10 border border-primary/30 text-primary text-sm font-semibold tracking-wider mb-6">
              REDEFINING SPACES
            </span>
            <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight mb-6">
              Visionary <span className="gold-gradient-text">Architecture</span><br />
              For The Modern Era.
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl leading-relaxed">
              Florence Architecture blends sustainable practices with uncompromising luxury to create spaces that inspire, endure, and elevate the human experience.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/portfolio">
                <Button size="lg" className="w-full sm:w-auto text-base">Explore Our Work</Button>
              </Link>
              <Link href="/book">
                <Button variant="glass" size="lg" className="w-full sm:w-auto text-base">Book a Consultation</Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services/Features */}
      <section className="py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Mastering Every Detail</h2>
            <div className="w-24 h-1 bg-primary mx-auto" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Building2, title: "Architectural Design", desc: "Award-winning concepts from initial sketches to final blueprints." },
              { icon: Box, title: "Interior Architecture", desc: "Curating volumes, light, and materials for stunning interior spaces." },
              { icon: Compass, title: "Master Planning", desc: "Comprehensive urban planning and sustainable development strategies." }
            ].map((feature, idx) => (
              <Card key={idx} className="bg-background border-none hover:-translate-y-2 transition-transform duration-300">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-6">
                    <feature.icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-display font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Featured Projects</h2>
              <div className="w-24 h-1 bg-primary" />
            </div>
            <Link href="/portfolio" className="hidden md:flex items-center gap-2 text-primary hover:text-primary/80 transition-colors font-medium">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {projects.slice(0, 4).map((project, i) => (
              <Link key={project.id} href={`/portfolio/${project.id}`} className="group relative overflow-hidden rounded-xl aspect-[4/3] block">
                <img 
                  src={project.imageUrl} 
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-80" />
                <div className="absolute bottom-0 left-0 p-8 w-full transform transition-transform duration-500 translate-y-4 group-hover:translate-y-0">
                  <span className="text-primary font-medium text-sm mb-2 block">{project.category}</span>
                  <h3 className="text-2xl font-display font-bold text-white mb-2">{project.title}</h3>
                  <p className="text-gray-300 text-sm line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                    {project.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Clients Marquee */}
      {clients.length > 0 && (
        <section className="py-16 border-y border-border bg-card overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 text-center">
            <h3 className="text-lg text-muted-foreground font-medium uppercase tracking-widest">Trusted By Visionaries</h3>
          </div>
          <div className="relative flex overflow-x-hidden">
            <div className="animate-marquee whitespace-nowrap flex items-center gap-16 px-8">
              {[...clients, ...clients].map((client, i) => (
                <div key={`${client.id}-${i}`} className="flex items-center gap-4 grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
                  {client.logoUrl ? (
                    <img src={client.logoUrl} alt={client.name} className="h-12 object-contain" />
                  ) : (
                    <span className="text-2xl font-display font-bold text-muted-foreground">{client.name}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5" />
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">Ready to Build the Future?</h2>
          <p className="text-xl text-muted-foreground mb-10">Let our AI assistant guide you or book a direct consultation with our lead architects.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link href="/ai-assistant">
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg border-primary/50">Chat with AI</Button>
            </Link>
            <Link href="/book">
              <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg">Schedule Consultation</Button>
            </Link>
          </div>
        </div>
      </section>

    </AppLayout>
  )
}
