import { AppLayout } from "@/components/layout/AppLayout"
import { useListProjects } from "@workspace/api-client-react"

export default function Gallery() {
  const { data: projects = [], isLoading } = useListProjects()

  return (
    <AppLayout>
      <div className="bg-card py-20 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">Inspiration Gallery</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            A visual journey through spaces we've crafted. Look closely, find your inspiration.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {isLoading ? (
          <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {projects.map((project) => (
              <div key={project.id} className="break-inside-avoid relative group rounded-lg overflow-hidden cursor-pointer">
                <img 
                  src={project.imageUrl} 
                  alt={project.title} 
                  className="w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <h4 className="text-white font-display font-bold text-xl px-4 text-center transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    {project.title}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
