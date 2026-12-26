import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AiFinder from "@/components/ai/AiFinder";
import { Reveal } from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";

export default function AiSection() {
  return (
    <section className="bg-base-200/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="AI product finder"
          title="Not sure what to pick? Just ask"
          description="Describe your project and our AI assistant recommends the best matches from the marketplace."
          action={
            <Link href="/ai-assistant" className="btn btn-outline btn-sm">
              Open full page <ArrowRight size={16} />
            </Link>
          }
        />
        <Reveal className="rounded-box border border-base-300 bg-base-100 p-5 sm:p-8">
          <AiFinder />
        </Reveal>
      </div>
    </section>
  );
}
