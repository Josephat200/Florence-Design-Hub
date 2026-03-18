import { AppLayout } from "@/components/layout/AppLayout"
import { Link } from "wouter"
import { useState } from "react"
import { useListProjects } from "@workspace/api-client-react"
import { Badge } from "@/components/ui/badge"
import { motion } from "framer-motion"

export default function Portfolio() {
  const [category, setCategory] = useState<string | undefined>()
  const { data: projects = [], isLoading } = useListProjects({ category })

  const categories = ["All", "Residential", "Commercial", "Hospitality", "Urban"]

  return (
    <AppLayout>
      <div className="bg-card py-20 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">Our Portfolio</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Explore our curated collection of architectural masterworks, showcasing our commitment to form, function, and luxury.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat === "All" ? undefined : cat)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                (category === cat || (cat === "All" && !category))
                  ? "bg-primary text-primary-foreground shadow-[0_0_15px_rgba(212,175,55,0.3)]"
                  : "bg-background border border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="animate-pulse bg-card rounded-xl aspect-[4/3] w-full" />
            ))}
          </div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {projects.map((project) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                key={project.id}
              >
                <Link href={`/portfolio/${project.id}`} className="group block relative overflow-hidden rounded-xl bg-card border border-border/50 hover:border-primary/50 transition-colors">
                  <div className="aspect-[4/3] overflow-hidden relative">
                    <img 
                      src={project.imageUrl} 
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {project.vrUrl && (
                      <div className="absolute top-4 right-4 z-10">
                        <Badge className="bg-black/50 backdrop-blur-md border-primary text-primary">VR Ready</Badge>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <span className="text-primary text-xs font-semibold tracking-wider uppercase mb-2 block">{project.category}</span>
                    <h3 className="text-xl font-display font-bold mb-2 group-hover:text-primary transition-colors">{project.title}</h3>
                    <p className="text-muted-foreground text-sm line-clamp-2">{project.description}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </AppLayout>
  )
}
