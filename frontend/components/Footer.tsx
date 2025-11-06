export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="container py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 font-semibold text-white">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-white text-black">
                ⛴️
              </span>
              <span>FreightAI</span>
            </div>
            <p className="mt-3 text-sm">
              Transform your freight forwarding business with AI-powered rate
              sheet processing and instant quote generation.
            </p>
            <p className="mt-6 text-xs text-slate-400">
              © 2024 FreightAI. All rights reserved.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold">Product</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="#features" className="hover:text-white">
                  Features
                </a>
              </li>
              <li>
                <a href="#demo" className="hover:text-white">
                  Demo
                </a>
              </li>
              <li>
                <span className="opacity-60">API</span>
              </li>
              <li>
                <span className="opacity-60">Integrations</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold">Company</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <span className="opacity-60">About</span>
              </li>
              <li>
                <span className="opacity-60">Blog</span>
              </li>
              <li>
                <span className="opacity-60">Careers</span>
              </li>
              <li>
                <span className="opacity-60">Contact</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold">Support</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <span className="opacity-60">Help Center</span>
              </li>
              <li>
                <span className="opacity-60">Documentation</span>
              </li>
              <li>
                <span className="opacity-60">Status</span>
              </li>
              <li>
                <span className="opacity-60">Security</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
