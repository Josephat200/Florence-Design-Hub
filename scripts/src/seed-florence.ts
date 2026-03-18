import { db } from "@workspace/db";
import {
  projectsTable,
  clientsTable,
  careersTable,
} from "@workspace/db/schema";

async function seed() {
  console.log("Seeding FLORENCE database...");

  const existingProjects = await db.select().from(projectsTable);
  if (existingProjects.length === 0) {
    await db.insert(projectsTable).values([
      {
        title: "The Meridian Residences",
        description: "A luxury residential complex featuring 48 units with panoramic views of Nairobi National Park. Inspired by natural light and organic forms, this project blends contemporary African aesthetics with sustainable design principles.",
        category: "Residential",
        imageUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
        vrUrl: "https://my.matterport.com/show/?m=sample",
        featured: true,
        completionYear: "2023",
        location: "Nairobi, Kenya",
        client: "Meridian Properties Ltd",
      },
      {
        title: "Savannah Business Park",
        description: "A mixed-use commercial complex spanning 12,000 sqm in the heart of Westlands. The design incorporates green roofs, solar panels, and rainwater harvesting systems, achieving EDGE certification.",
        category: "Commercial",
        imageUrl: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80",
        vrUrl: null,
        featured: true,
        completionYear: "2022",
        location: "Westlands, Nairobi",
        client: "Savannah Developments",
      },
      {
        title: "Rift Valley Eco Lodge",
        description: "A 40-suite luxury eco-lodge perched on the edge of the Great Rift Valley. The architecture responds to the dramatic landscape with cantilevered viewing decks and locally sourced stone construction.",
        category: "Hospitality",
        imageUrl: "https://images.unsplash.com/photo-1535827841776-24afc1e255ac?w=800&q=80",
        vrUrl: "https://my.matterport.com/show/?m=sample2",
        featured: true,
        completionYear: "2023",
        location: "Naivasha, Kenya",
        client: "Rift Safari Group",
      },
      {
        title: "Mombasa Cultural Centre",
        description: "A landmark public building celebrating Swahili coastal heritage. The design incorporates traditional lattice screens, coral stone textures, and open-air courtyards, creating a space for art, education, and community gatherings.",
        category: "Cultural",
        imageUrl: "https://images.unsplash.com/photo-1604933762021-5d6d3fd89f97?w=800&q=80",
        vrUrl: null,
        featured: false,
        completionYear: "2021",
        location: "Mombasa, Kenya",
        client: "Mombasa County Government",
      },
      {
        title: "Lavington Villas",
        description: "A collection of six bespoke residential villas in Nairobi's prestigious Lavington suburb. Each villa is uniquely designed with customized interiors, private pools, and smart home technology.",
        category: "Residential",
        imageUrl: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80",
        vrUrl: null,
        featured: false,
        completionYear: "2022",
        location: "Lavington, Nairobi",
        client: "Private Clients",
      },
      {
        title: "Kigali Innovation Hub",
        description: "A state-of-the-art tech campus in Rwanda's capital, designed to foster innovation and collaboration. Features flexible co-working spaces, maker labs, auditoriums, and lush biophilic gardens.",
        category: "Commercial",
        imageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
        vrUrl: "https://my.matterport.com/show/?m=sample3",
        featured: true,
        completionYear: "2024",
        location: "Kigali, Rwanda",
        client: "Rwanda Development Board",
      },
    ]);
    console.log("✓ Projects seeded");
  }

  const existingClients = await db.select().from(clientsTable);
  if (existingClients.length === 0) {
    await db.insert(clientsTable).values([
      { name: "Kenya National Government", industry: "Government", description: "Major public infrastructure projects", logoUrl: null },
      { name: "Equity Group Holdings", industry: "Finance", description: "Branch network and headquarters", logoUrl: null },
      { name: "Safaricom PLC", industry: "Telecommunications", description: "Corporate campus and retail spaces", logoUrl: null },
      { name: "Radisson Hotels", industry: "Hospitality", description: "Boutique hotel properties", logoUrl: null },
      { name: "Diageo East Africa", industry: "Manufacturing", description: "Industrial and office facilities", logoUrl: null },
      { name: "East African Breweries", industry: "Manufacturing", description: "Factory and corporate headquarters", logoUrl: null },
      { name: "Kenyatta University", industry: "Education", description: "Campus expansion and student facilities", logoUrl: null },
      { name: "Nairobi Metropolitan Services", industry: "Government", description: "Urban planning and public spaces", logoUrl: null },
    ]);
    console.log("✓ Clients seeded");
  }

  const existingCareers = await db.select().from(careersTable);
  if (existingCareers.length === 0) {
    await db.insert(careersTable).values([
      {
        title: "Senior Architect",
        department: "Design",
        type: "full-time",
        location: "Nairobi, Kenya",
        description: "Lead complex architectural projects from concept to completion. You will collaborate with clients, engineers, and contractors to deliver exceptional buildings that define skylines.",
        requirements: "ARB Kenya registered. 7+ years experience. Proficient in AutoCAD, Revit, SketchUp. Strong design portfolio.",
        salary: "KES 250,000 - 400,000 per month",
        isOpen: true,
      },
      {
        title: "Interior Designer",
        department: "Interiors",
        type: "full-time",
        location: "Nairobi, Kenya",
        description: "Create stunning interior spaces that complement our architectural projects. Work directly with high-net-worth clients to bring their visions to life.",
        requirements: "Bachelor's in Interior Design. 4+ years experience. Knowledge of 3D rendering software. Excellent client communication skills.",
        salary: "KES 120,000 - 200,000 per month",
        isOpen: true,
      },
      {
        title: "Project Manager",
        department: "Construction",
        type: "full-time",
        location: "Nairobi, Kenya",
        description: "Oversee construction projects, manage contractor relationships, budgets, and timelines to ensure on-time, on-budget project delivery.",
        requirements: "Degree in Construction Management or Engineering. PMP certification preferred. 5+ years site management experience.",
        salary: "KES 180,000 - 300,000 per month",
        isOpen: true,
      },
      {
        title: "Architectural Graduate / Intern",
        department: "Design",
        type: "internship",
        location: "Nairobi, Kenya",
        description: "Join our design team as a graduate intern. You will work alongside senior architects on live projects, gaining invaluable hands-on experience.",
        requirements: "Architecture degree (completed or final year). Basic AutoCAD and SketchUp skills. Creative mindset and passion for great design.",
        salary: "KES 30,000 - 50,000 per month",
        isOpen: true,
      },
    ]);
    console.log("✓ Careers seeded");
  }

  console.log("✅ Seeding complete!");
}

seed().catch(console.error).finally(() => process.exit(0));
