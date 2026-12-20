import { SITE_NAME } from "@/lib/constants";

const ASSET_TYPES = [
  "Website templates",
  "UI kits",
  "Source code",
  "Graphics",
  "Illustrations",
  "E-books",
  "Presentation templates",
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-16">
      <div className="space-y-3">
        <span className="badge badge-accent">Theme check</span>
        <h1 className="text-5xl font-extrabold tracking-tight">{SITE_NAME}</h1>
        <p className="text-base-content/70">
          If you can see violet, lime and pink below, with rounded cards, the
          theme is working.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button className="btn btn-primary">Primary</button>
        <button className="btn btn-secondary">Secondary</button>
        <button className="btn btn-accent">Accent</button>
        <button className="btn btn-outline">Outline</button>
        <span className="badge badge-success">Success</span>
        <span className="badge badge-error">Error</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {ASSET_TYPES.map((type) => (
          <span key={type} className="badge badge-soft badge-primary badge-lg">
            {type}
          </span>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="card bg-base-200 shadow-sm">
            <div className="card-body">
              <h2 className="card-title text-base">Sample product {item}</h2>
              <p className="text-sm text-base-content/70">
                A placeholder card to check spacing and rounded corners.
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
