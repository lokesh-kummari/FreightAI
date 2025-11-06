export default function CTA() {
  return (
    <section id="cta" className="py-16 bg-slate-900 text-white">
      <div className="container text-center">
        <h2 className="text-3xl font-extrabold">
          Ready to Transform Your Freight Business?
        </h2>
        <p className="mt-2 text-slate-300">
          Join freight forwarders who are streamlining their rate management and
          quote generation
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <a
            href="#"
            className="px-5 py-3 rounded-lg bg-white text-slate-900 hover:bg-slate-100"
          >
            Get Started
          </a>
          <a
            href="#"
            className="px-5 py-3 rounded-lg ring-1 ring-white/30 hover:bg-white/10"
          >
            Schedule Demo
          </a>
        </div>
        <div className="mt-6 text-slate-400 text-sm">
          Free to start • Multi-format support • Setup in minutes
        </div>
      </div>
    </section>
  );
}
