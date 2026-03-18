import { AppLayout } from "@/components/layout/AppLayout"

export default function About() {
  return (
    <AppLayout>
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">Our Legacy of Excellence</h1>
              <div className="w-20 h-1 bg-primary mb-8" />
              <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
                <p>
                  Founded on the principles of visionary design and uncompromising quality, Florence Architecture has spent over a decade redefining the built environment across East Africa and beyond.
                </p>
                <p>
                  We believe that true luxury lies not just in the materials used, but in the intelligent curation of space, light, and natural elements. Our designs seek harmony between bold modern aesthetics and the surrounding context.
                </p>
                <p>
                  Every project is a collaborative journey. From the first conceptual sketch to the final masterwork, our team of dedicated architects and designers work tirelessly to bring our clients' most ambitious visions to life.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 translate-x-4 translate-y-4 rounded-xl -z-10" />
              {/* team discussing blueprints */}
              <img 
                src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&q=80" 
                alt="Florence Architecture Team"
                className="rounded-xl object-cover w-full aspect-[4/5] shadow-2xl border border-border/50"
              />
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
