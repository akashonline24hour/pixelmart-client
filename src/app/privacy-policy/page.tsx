import type { Metadata } from "next";
import LegalDocument, {
  type LegalSection,
} from "@/components/ui/LegalDocument";
import { CONTACT, SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Privacy Policy" };

const SECTIONS: LegalSection[] = [
  {
    title: "Information we collect",
    paragraphs: ["We collect only what we need to run the marketplace."],
    items: [
      "Account details: your name, email address, profile photo and, if you add them, your phone number and bio.",
      "If you sign in with Google, the name, email address and photo that Google shares with us.",
      "Seller details: the store information you submit in a seller application, and the products and files you upload.",
      "Activity on the platform: your orders, payment status, downloads, reviews and favorites.",
    ],
  },
  {
    title: "How we use your information",
    items: [
      "To create your account and keep you signed in.",
      "To process purchases, verify payments and give you access to the files you bought.",
      "To show your public seller profile, your products and your reviews.",
      "To review products and seller applications, prevent abuse and keep the platform safe.",
      "To answer your messages and send important notices about your account.",
    ],
  },
  {
    title: "Payments",
    paragraphs: [
      `Payments are handled by Stripe. ${SITE_NAME} never sees or stores your full card number. We keep the payment reference, amount and status that Stripe returns, so we can confirm your order and give you your downloads.`,
    ],
  },
  {
    title: "Files and images",
    paragraphs: [
      "Product files are kept in private storage and can only be downloaded through short-lived links created after a verified purchase. Product and profile images are stored with an image hosting service and are visible to anyone who views the page they appear on.",
    ],
  },
  {
    title: "Cookies and sessions",
    paragraphs: [
      "We use a secure session cookie to keep you logged in. We do not use advertising cookies.",
    ],
  },
  {
    title: "Who else handles your data",
    paragraphs: [
      "We rely on a small number of service providers to run the platform: Stripe (payments), MongoDB (database), Supabase (private file storage), imgbb (image hosting), Google (optional sign-in) and Vercel (hosting). They only process data as needed to provide their service. If you use the AI product finder, your search text is sent to an AI provider to produce recommendations. We do not sell your personal information.",
    ],
  },
  {
    title: "Keeping your data safe",
    paragraphs: [
      "Passwords are stored in hashed form. Access to sensitive actions is checked on our server every time, based on your verified account and role. No system is perfectly secure, but we work to protect your information.",
    ],
  },
  {
    title: "Your choices",
    paragraphs: [
      `You can update your name, photo, phone number and bio from your dashboard profile page. To ask for a copy of your data or to have your account removed, contact us at ${CONTACT.email}. Some records, such as completed orders, may have to be kept for accounting and dispute purposes.`,
    ],
  },
  {
    title: "Changes to this policy",
    paragraphs: [
      "We may update this policy from time to time. The date at the top of this page shows when it last changed.",
    ],
  },
  {
    title: "Contact us",
    paragraphs: [`Questions about privacy? Write to us at ${CONTACT.email}.`],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      updated="December 2026"
      intro={`This policy explains what information ${SITE_NAME} collects, how we use it and the choices you have. By using the platform you agree to the practices described here.`}
      sections={SECTIONS}
    />
  );
}
