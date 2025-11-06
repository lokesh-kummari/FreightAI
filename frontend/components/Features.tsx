function Card({ title, children, icon }: any) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-soft">
      <div className="h-10 w-10 rounded-xl bg-slate-900 text-white grid place-items-center text-xl">
        {icon}
      </div>
      <h3 className="mt-4 text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-slate-600">{children}</p>
      <ul className="mt-4 space-y-2 text-sm text-slate-700">
        <li>✅ Multi-format support</li>
        <li>✅ Major carrier compatibility</li>
        <li>✅ Multi-currency handling</li>
      </ul>
    </div>
  );
}

export default function Features() {
  return (
    <section id="features" className="py-16 bg-white">
      <div className="container">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold">What FreightAI Does</h2>
          <p className="mt-2 text-slate-600">
            Eliminate manual rate sheet management forever
          </p>
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-6">
          <Card title="Upload Rates" icon="⤴️">
            Support for multiple file formats including PDF, Excel, CSV, and
            images. AI-powered extraction for accurate rate parsing.
          </Card>

          <div className="rounded-2xl bg-white p-6 shadow-soft">
            <div className="h-10 w-10 rounded-xl bg-yellow-400 text-black grid place-items-center text-xl">
              ⚡
            </div>
            <h3 className="mt-4 text-xl font-semibold">Generate Quotes</h3>
            <p className="mt-2 text-slate-600">
              Create professional freight quotes using your uploaded rates.
              Streamlined process from request to quote generation.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>✅ Professional PDF output</li>
              <li>✅ Automated calculations</li>
              <li>✅ Quick turnaround</li>
            </ul>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-soft">
            <div className="h-10 w-10 rounded-xl bg-sky-100 text-slate-900 grid place-items-center text-xl">
              🛡️
            </div>
            <h3 className="mt-4 text-xl font-semibold">Freight Rates</h3>
            <p className="mt-2 text-slate-600">
              Comprehensive rate repository with monitoring and analytics. Track
              your rates and optimize pricing strategies.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>✅ Rate monitoring</li>
              <li>✅ Analytics dashboard</li>
              <li>✅ Data insights</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
