// Site-wide settings. Change the name and tagline here; every page reads from this file.
export const site = {
  name: "Ramanujan",
  /** The live address, used for the sitemap and for link previews when a page is shared. */
  url: "https://ramanujan.site",
  tagline: "Free study material for India's top exams",
  description:
    "Free syllabus, notes, YouTube playlists, official papers and practice questions for India's top competitive exams, organised exam by exam and subject by subject.",
  author: "Manas Ranjan Bissoyi",
  /**
   * Where the "Share a resource" form sends submissions when the student presses Send.
   * This uses FormSubmit (formsubmit.co), which forwards each submission to the inbox in the URL.
   * The first submission ever sent makes FormSubmit email that inbox an activation link; press it once.
   * After activating, FormSubmit gives a random alias you can put here instead of the address to hide it.
   * `contactEmail` is only a fallback: if set and `formEndpoint` is empty, the form opens the email app.
   */
  formEndpoint: "https://formsubmit.co/ajax/princemrb89@gmail.com",
  contactEmail: "",
  /** Address the sidebar "Contact" link writes to (opens Gmail's compose window). */
  email: "princemrb89@gmail.com",
  /**
   * Cloudflare Web Analytics token. Visitor counts only: no cookies, no sign-in, nothing personal.
   * Get it from Cloudflare: Analytics & Logs > Web Analytics > Add a site > "Manage site" > JS snippet,
   * and paste the value of "token" here. Leave empty to switch analytics off.
   */
  analyticsToken: "",
  /** Profile links shown as icons at the bottom of the sidebar. Leave empty to hide an icon. */
  linkedin: "https://www.linkedin.com/in/manas-ranjan-bissoyi-76a29b202",
  x: "https://x.com/BissoyiMan13159",
};
