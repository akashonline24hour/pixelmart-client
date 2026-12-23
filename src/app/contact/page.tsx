import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import { CONTACT } from "@/lib/constants";

export const metadata: Metadata = { title: "Contact Us" };

const DETAILS = [
  {
    icon: Mail,
    label: "Email",
    value: CONTACT.email,
    href: `mailto:${CONTACT.email}`,
  },
  {
    icon: Phone,
    label: "Phone",
    value: CONTACT.phone,
    href: `tel:${CONTACT.phone.replace(/[^+\d]/g, "")}`,
  },
  { icon: MapPin, label: "Address", value: CONTACT.address, href: "" },
];

export default function ContactPage() {
  return (
    <>
      <section className="bg-neutral text-neutral-content">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-widest text-accent">
            Contact us
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            We would love to hear from you
          </h1>
          <p className="mt-3 max-w-2xl text-neutral-content/70">
            Questions about an order, a product or becoming a seller? Send us a
            message and we will get back to you.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:px-8">
        <div className="space-y-4">
          {DETAILS.map(({ icon: Icon, label, value, href }) => (
            <div
              key={label}
              className="flex items-center gap-4 rounded-box border border-base-300 bg-base-100 p-5"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon size={22} />
              </span>
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-base-content/60">
                  {label}
                </p>
                {href ? (
                  <a
                    href={href}
                    className="block truncate font-semibold hover:text-primary"
                  >
                    {value}
                  </a>
                ) : (
                  <p className="font-semibold">{value}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="card border border-base-300 bg-base-100">
          <div className="card-body gap-5">
            <h2 className="text-xl font-bold">Send us a message</h2>
            <ContactForm />
          </div>
        </div>
      </div>
    </>
  );
}
