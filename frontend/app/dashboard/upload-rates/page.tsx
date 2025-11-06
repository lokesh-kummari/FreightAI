"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/DashboardHeader";
import { getToken } from "@/lib/auth";
import { apiMe } from "@/lib/api";

type UploadedFile = {
  name: string;
  size: number;
  type: string;
  status: "queued" | "uploading" | "done" | "error";
};

export default function UploadRatesPage() {
  const router = useRouter();

  // user / auth
  const [name, setName] = useState("User");
  const [userId, setUserId] = useState<string | null>(null);

  // upload UI state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<UploadedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // -------------------
  // Auth gate
  // -------------------
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/signin");
      return;
    }

    apiMe(token)
      .then((data) => {
        // you can store email prefix as display name
        const base = (data.email || "").split("@")[0] || "User";
        setName(base);

        // save userId (we'll send this to backend when uploading)
        // depends on what apiMe returns. If not provided,
        // you can store email as identifier for now.
        setUserId(data.userId || data.email || null);
      })
      .catch(() => {
        router.replace("/signin");
      });
  }, [router]);

  // -------------------
  // open file chooser
  // -------------------
  function handleChooseClick() {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }

  // -------------------
  // user picked files
  // -------------------
  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Map files to UI objects
    const mapped = Array.from(files).map((f) => ({
      name: f.name,
      size: f.size,
      type: f.type || "application/octet-stream",
      status: "queued" as const,
    }));

    // Show them in sidebar immediately
    setSelectedFiles((prev) => [...prev, ...mapped]);

    // OPTIONAL: immediately send to backend.
    // If you'd rather have a "Start Processing" button, skip this call here.
    await uploadFilesToBackend(files);
  }

  // -------------------
  // send files to backend FastAPI
  // -------------------
  async function uploadFilesToBackend(files: FileList) {
    if (!userId) {
      console.warn("No userId yet, cannot upload");
      return;
    }

    setIsProcessing(true);

    // we'll just send first file for now
    const file = files[0];

    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:8000/api/extract", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("Extraction response:", data);

      // Update status of that file in sidebar to "done"
      setSelectedFiles((prev) =>
        prev.map((f) => (f.name === file.name ? { ...f, status: "done" } : f))
      );
    } catch (err) {
      console.error("Upload failed:", err);
      setSelectedFiles((prev) =>
        prev.map((f) => (f.name === file.name ? { ...f, status: "error" } : f))
      );
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* dashboard nav/header */}
      <DashboardHeader name={name} active="upload" />

      {/* main content */}
      <section className="container mx-auto px-4 py-6">
        {/* Outer card (border box wrapping breadcrumb + grids) */}
        <div className="rounded-xl border border-slate-300 bg-white shadow-sm">
          {/* Top: breadcrumb + title */}
          <div className="border-b border-slate-200 px-6 py-4">
            {/* breadcrumb row */}
            <div className="text-[13px] text-slate-500 flex items-center gap-2">
              <span className="text-slate-400 text-[14px] leading-none">‹</span>
              <span>/ Upload Rate Sheets</span>
            </div>

            {/* heading */}
            <div className="mt-4">
              <h1 className="text-xl font-semibold text-slate-900">
                Upload New Rates
              </h1>
              <p className="mt-2 text-[13px] text-slate-600 max-w-2xl leading-relaxed">
                Upload your carrier rate sheets and let AI extract all the data
                automatically.
              </p>
            </div>
          </div>

          {/* 2-column layout */}
          <div className="px-6 py-6 grid gap-6 lg:grid-cols-3">
            {/* LEFT SIDE */}
            <div className="lg:col-span-2 flex flex-col">
              {/* Upload box card */}
              <div className="rounded-lg border border-slate-300 bg-white">
                <div className="p-6">
                  {/* Dotted drop area */}
                  <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50/50 p-10 text-center">
                    {/* circular icon */}
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 text-xl">
                      ⬆
                    </div>

                    <div className="mt-4 text-[15px] font-semibold text-slate-800">
                      Drop rate sheets here
                    </div>

                    <div className="mt-2 text-[13px] text-slate-500 max-w-sm mx-auto leading-relaxed">
                      Supports PDF, Excel, CSV, and images up to 50MB
                    </div>

                    {/* Choose Files button */}
                    <div className="mt-5">
                      <button
                        onClick={handleChooseClick}
                        className="inline-flex items-center gap-2 rounded-md bg-black px-4 py-2 text-white text-[13px] font-medium hover:bg-slate-900 disabled:opacity-50"
                        disabled={isProcessing}
                      >
                        <span className="text-[14px] leading-none">⬆</span>
                        <span>
                          {isProcessing ? "Uploading..." : "Choose Files"}
                        </span>
                      </button>

                      {/* hidden input that actually opens OS file picker */}
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                        // accept matches your supported doc types
                        accept=".pdf,.csv,.xls,.xlsx,.png,.jpg,.jpeg"
                      />
                    </div>
                  </div>

                  {/* Below dropzone: sample mode + file type cards */}
                  <div className="mt-6 space-y-4">
                    {/* Sample Mode checkbox */}
                    <label className="flex items-start gap-2 text-[12px] text-slate-600 leading-snug">
                      <input
                        type="checkbox"
                        className="mt-[2px] h-4 w-4 rounded border-slate-300 text-slate-900"
                      />
                      <span>
                        Use sample mode (simulated processing for testing)
                      </span>
                    </label>

                    {/* File type cards row */}
                    <div className="grid gap-4 sm:grid-cols-4">
                      <FileTypeCard icon="📄" label="PDF Files" />
                      <FileTypeCard icon="📊" label="Excel Files" />
                      <FileTypeCard icon="📑" label="CSV Files" />
                      <FileTypeCard icon="🖼" label="Images" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="flex flex-col gap-6">
              {/* Processing Status */}
              <div className="rounded-lg border border-slate-300 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-4 flex items-center gap-2">
                  <span className="text-[15px] text-slate-700">⏲</span>
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    Processing Status
                  </h2>
                </div>
                <div className="p-5 text-center">
                  <div className="text-4xl mb-2 text-slate-500">🕒</div>
                  <div className="text-[13px] text-slate-500 leading-snug">
                    {isProcessing ? "Processing..." : "No files processing"}
                  </div>
                </div>
              </div>

              {/* Uploaded Files */}
              <div className="rounded-lg border border-slate-300 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-4 flex items-center gap-2">
                  <span className="text-[15px] text-slate-700">📂</span>
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    Uploaded Files
                  </h2>
                </div>

                <div className="p-5 text-sm text-slate-700 max-h-48 overflow-y-auto">
                  {selectedFiles.length === 0 ? (
                    <div className="text-center text-slate-500 text-[13px] leading-snug">
                      <div className="text-4xl mb-2 text-slate-500">📄</div>
                      No uploads yet
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {selectedFiles.map((f, idx) => (
                        <li
                          key={idx}
                          className="flex items-start justify-between border border-slate-200 rounded-md p-2"
                        >
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-800 break-all">
                              {f.name}
                            </span>
                            <span className="text-[12px] text-slate-500">
                              {Math.round(f.size / 1024)} KB · {f.type}
                            </span>
                          </div>
                          <span
                            className={`text-[10px] font-medium ${
                              f.status === "done"
                                ? "text-green-600"
                                : f.status === "error"
                                ? "text-red-600"
                                : "text-slate-500"
                            }`}
                          >
                            {f.status === "queued" && "Queued"}
                            {f.status === "uploading" && "Uploading..."}
                            {f.status === "done" && "Done"}
                            {f.status === "error" && "Error"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Tips for Best Results */}
              <div className="rounded-lg border border-slate-300 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-4 flex items-center gap-2">
                  <span className="text-[15px] text-amber-500">💡</span>
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    Tips for Best Results
                  </h2>
                </div>
                <ul className="p-5 text-[12px] text-slate-600 space-y-3 leading-relaxed">
                  <li>• Use original carrier rate sheets if possible</li>
                  <li>• Make sure tables are readable, not blurry</li>
                  <li>• Include surcharges / validity dates</li>
                  <li>• Avoid handwritten screenshots/photos</li>
                </ul>
              </div>
            </div>
          </div>
          {/* end grid */}
        </div>
      </section>
    </main>
  );
}

// helper: displays the little PDF / Excel / CSV / Images cards
function FileTypeCard({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="rounded-lg border border-slate-300 bg-white p-4 text-center shadow-sm text-[13px] text-slate-700">
      <div className="text-2xl mb-2">{icon}</div>
      <div className="font-medium text-slate-800 text-[13px] leading-tight">
        {label}
      </div>
    </div>
  );
}
