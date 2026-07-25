import { Hero } from "@/components/landing/hero";
import { LeadForm } from "@/components/landing/lead-form";

export default function Home() {
  return (
    <main>
      <Hero />
      <div className="px-6 pb-20">
        <LeadForm />
      </div>
    </main>
  );
}
