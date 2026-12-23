import type { Metadata } from "next";
import LegalDocument, {
  type LegalSection,
} from "@/components/ui/LegalDocument";
import { CONTACT, SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Terms & Conditions" };

const SECTIONS: LegalSection[] = [
  {
    title: "Accounts and roles",
    paragraphs: [
      "You must provide accurate information when you register and keep your login details private. Every new account starts as a buyer. A buyer can apply to become a seller, and an administrator decides whether to approve the application. Roles cannot be changed by users themselves.",
    ],
  },
  {
    title: "Buying products",
    items: [
      "Prices are shown in US dollars. The amount you see at checkout is the amount you pay.",
      "A purchase is complete only after the payment is verified by our server. You can then download your files from your dashboard.",
      "Each product is licensed for your own use under the terms the seller describes on the product page. You may not resell, redistribute or share the files unless the product page says you can.",
      "Because digital files cannot be returned, purchases are generally final. If a file is broken or not as described, contact us and we will work with the seller to put it right.",
    ],
  },
  {
    title: "Selling products",
    items: [
      "Sellers must own, or have the right to sell, everything they upload.",
      "New and significantly changed products are reviewed by an administrator before they appear on the marketplace. We may reject a product and will give a reason.",
      `${SITE_NAME} keeps a 10% commission on each sale. The seller's share is 90%. Earnings are calculated and reported on your seller dashboard.`,
      "Products that have been sold may be archived instead of deleted, so buyers keep access to their downloads.",
    ],
  },
  {
    title: "Content rules",
    paragraphs: ["You may not upload or publish content that:"],
    items: [
      "infringes someone else's copyright, trademark or other rights;",
      "contains malware, hidden code or anything designed to harm a device;",
      "is illegal, hateful, harassing or misleading;",
      "uses fake reviews or other attempts to manipulate ratings.",
    ],
  },
  {
    title: "Reviews",
    paragraphs: [
      "Only buyers who have purchased a product can review it, one review per product. Reviews should be honest and relevant. We may remove a review that breaks these terms and will record the reason.",
    ],
  },
  {
    title: "Blocked accounts",
    paragraphs: [
      "We may block an account that breaks these terms or the law. A blocked account cannot buy, sell, upload or use dashboard features until an administrator restores it.",
    ],
  },
  {
    title: "Availability and liability",
    paragraphs: [
      `We work to keep ${SITE_NAME} available, but we cannot promise uninterrupted service. To the extent the law allows, ${SITE_NAME} is not liable for indirect losses arising from the use of the platform or from products sold by independent sellers.`,
    ],
  },
  {
    title: "Changes to these terms",
    paragraphs: [
      "We may update these terms. Continuing to use the platform after a change means you accept the new version.",
    ],
  },
  {
    title: "Contact us",
    paragraphs: [
      `Questions about these terms? Write to us at ${CONTACT.email}.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms & Conditions"
      updated="December 2026"
      intro={`These terms are the agreement between you and ${SITE_NAME}. Please read them before you buy or sell anything on the platform.`}
      sections={SECTIONS}
    />
  );
}
