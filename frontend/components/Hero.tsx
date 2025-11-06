function Step({
  index,
  title,
  desc,
  color,
}: {
  index: number;
  title: string;
  desc: string;
  color: "blue" | "yellow" | "green";
}) {
  const dot =
    color === "blue"
      ? "bg-sky-500"
      : color === "yellow"
      ? "bg-amber-400"
      : "bg-emerald-500";

  return (
    <div className="flex items-center justify-between rounded-xl bg-white/80 backdrop-blur px-6 py-5 shadow-soft">
      <div className="flex items-start gap-4">
        <div
          className={`mt-1 h-9 w-9 rounded-full ${dot} text-white grid place-items-center font-semibold text-base`}
        >
          {index}
        </div>
        <div>
          <p className="font-semibold text-lg">{title}</p>
          <p className="text-sm text-slate-600">{desc}</p>
        </div>
      </div>
      <div className="text-2xl text-slate-300">→</div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="pt-[64px] min-h-screen flex items-center">
      <div className="container grid lg:grid-cols-2 gap-16 items-center py-8">
        {/* LEFT TEXT */}
        <div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight text-slate-900">
            Your Complete
            <br />
            Freight Rate Repository
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-xl leading-relaxed">
            All-in-one platform for freight forwarders. Monitor rates, generate
            quotes, and manage your freight operations with{" "}
            <span className="font-semibold text-slate-800">
              AI-powered analytics.
            </span>
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#cta"
              className="px-7 py-4 rounded-xl text-lg font-medium bg-slate-900 text-white hover:bg-black transition"
            >
              Get Started
            </a>
            <a
              href="#features"
              className="px-7 py-4 rounded-xl text-lg font-medium ring-1 ring-slate-300 hover:bg-white transition"
            >
              See How It Works
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6 text-base text-slate-600">
            <div>✅ Free to start</div>
            <div>✅ All file formats supported</div>
            <div>✅ Setup in minutes</div>
          </div>
        </div>

        {/* RIGHT STEPS */}
        <div className="rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 p-8 shadow-soft">
          <div className="space-y-5">
            <Step
              index={1}
              title="Upload Rate Sheet"
              desc="PDF, Excel, CSV – any format"
              color="blue"
            />
            <Step
              index={2}
              title="AI Extracts Data"
              desc="Intelligent rate parsing and analysis"
              color="yellow"
            />
            <Step
              index={3}
              title="Generate Quote"
              desc="Professional quotes and analytics"
              color="green"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
