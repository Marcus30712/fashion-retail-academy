import { el } from "./dom.js";

// These labels describe the referenced material, not the license of the app.
export function referenceTerms(href) {
  if (!href) return null;
  const url = new URL(href);
  if (url.hostname !== "github.com") return null;
  const repo = url.pathname.split("/").slice(1,3).join("/").toLowerCase();
  return ({
    "openstax/osbooks-principles-marketing":"OpenStax · Principles of Marketing · CC BY-NC-SA 4.0",
    "openstax/osbooks-principles-accounting-bundle":"OpenStax · Principles of Accounting · CC BY-NC-SA 4.0",
    "openstax/osbooks-introduction-business":"OpenStax · Introduction to Business · CC BY 4.0",
    "shopify/dawn":"Shopify Dawn · Restricted theme license"
  })[repo] || null;
}

export function credits() {
  const detail = (label,...children) => el("details",{class:"review-notes"},
    el("summary",null,label),...children);
  return el("section",{class:"panel set-row credits"},
    el("h2",null,"About this project"),
    el("p",null,"A free, independent learning project shared as a personal portfolio. No purchases or paid certificates."),
    detail("Sources & educational use",
      el("p",null,"Lesson notes identify sources. Use the source button after answering to see references. External links require an internet connection."),
      el("p",null,"Thread Lane is fictional. Simulations use illustrative figures. Course completion records are for personal learning and do not confer professional accreditation."),
      el("p",null,"Brand names belong to their respective owners. References to brands and publishers do not imply sponsorship or endorsement."),
      el("p",null,"Linked works have their own terms. Free access does not grant permission to copy them. Check separate rights for illustrations, including Lina, and third-party materials.")),
    detail("Open source licenses",
      el("p",null,"Learning-App-Template · Original software notice"),
      el("pre",{class:"license-copy"},document.getElementById("software-license").textContent)));
}
