function Stat({ label, value, sub }: any) {
  return (
    <div className="rounded-xl bg-slate-800/70 p-4">
      <div className="text-slate-300 text-sm">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-white">{value}</div>
      <div className="text-emerald-400 text-xs mt-1">{sub}</div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <section id="demo" className="py-16">
      <div className="container">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold">
            Your Freight Command Center
          </h2>
          <p className="mt-2 text-slate-600">
            Modern dashboard designed for freight professionals
          </p>
        </div>

        <div className="mt-10 rounded-2xl bg-slate-900 p-6 shadow-soft">
          <div className="grid sm:grid-cols-4 gap-4">
            <Stat
              label="Quotes This Month"
              value="47"
              sub="+12% vs last month"
            />
            <Stat label="Active Contracts" value="12" sub="+3 new this week" />
            <Stat label="Won Quotes" value="23" sub="48.9% win rate" />
            <Stat label="Avg Response Time" value="28s" sub="✓ 96% faster" />
          </div>

          <div className="mt-8 grid md:grid-cols-2 gap-6 text-slate-200">
            <div className="rounded-xl bg-slate-800/60 p-4">
              <h4 className="font-semibold mb-3">Quote Pipeline</h4>
              <ul className="space-y-2 text-sm">
                <li>📥 Received — 6</li>
                <li>✉️ Sent — 18</li>
                <li>✅ Won — 12</li>
                <li>❌ Lost — 4</li>
                <li>⏳ Pending — 7</li>
              </ul>
            </div>

            <div className="rounded-xl bg-slate-800/60 p-4">
              <h4 className="font-semibold mb-3">Rate Trends by Route</h4>
              <ul className="space-y-2 text-sm">
                <li>Asia → Europe — $2,400 ⤴︎</li>
                <li>Asia → North America — $3,200 ⤵︎</li>
                <li>Europe → North America — $1,800 ⤴︎</li>
                <li>Intra-Asia — $950 ⤴︎</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
