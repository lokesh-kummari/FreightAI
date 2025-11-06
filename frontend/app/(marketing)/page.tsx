import Hero from "@/components/Hero";
import Features from "@/components/Features";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export default function LandingPage() {
  return (
    <main className="flex flex-col min-h-screen bg-[#f6f8fb]">
      {/* Hero Section */}
      <Hero />

      {/* Features Section */}
      <section id="features" className="py-20">
        <Features />
      </section>

      {/* Call-to-Action Section */}
      <section id="cta" className="py-20 bg-white">
        <CTA />
      </section>

      {/* Footer Section */}
      <Footer />
    </main>
  );
}
