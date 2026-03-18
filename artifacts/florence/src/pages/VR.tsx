import { AppLayout } from "@/components/layout/AppLayout"
import { Button } from "@/components/ui/button"
import { Cuboid, Play } from "lucide-react"

export default function VR() {
  return (
    <AppLayout>
      <div className="relative h-[calc(100vh-80px)] overflow-hidden bg-background flex flex-col items-center justify-center">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/vr-abstract.png`}
            alt="VR Architecture Wireframe"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>

        <div className="relative z-10 text-center max-w-3xl px-4">
          <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse shadow-[0_0_50px_rgba(212,175,55,0.4)]">
            <Cuboid className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-bold mb-6">Virtual Reality Integration</h1>
          <p className="text-xl text-muted-foreground mb-10 leading-relaxed">
            Experience our spaces before they exist. Put on your headset or use your device's gyroscope to walk through our fully rendered architectural models.
          </p>
          <div className="bg-card/50 backdrop-blur-md border border-border rounded-2xl p-8 max-w-xl mx-auto mb-8 text-left shadow-2xl">
            <h3 className="font-bold text-lg mb-2 flex items-center gap-2"><Play className="w-4 h-4 text-primary" /> The Florence Tower (Demo)</h3>
            <p className="text-sm text-muted-foreground mb-6">A fully interactive 360° walkthrough of the lobby and penthouse suite.</p>
            <div className="aspect-video bg-black rounded-lg border border-border/50 flex items-center justify-center relative group overflow-hidden cursor-pointer">
              <img 
                src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80" 
                className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700" 
                alt="placeholder" 
              />
              <Button size="lg" className="relative z-10 rounded-full shadow-[0_0_30px_rgba(0,0,0,0.8)]"><Cuboid className="w-4 h-4 mr-2" /> Enter VR Mode</Button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
