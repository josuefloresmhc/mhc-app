import AccessLogin from "./components/AccessLogin";
import MethodPreview from "./components/MethodPreview";

type SearchParams = { [key: string]: string | string[] | undefined };

function getNotice(searchParams: SearchParams): string | null {
  const access = searchParams.access;
  const checkout = searchParams.checkout;
  const login = searchParams.login;
  const signedOut = searchParams["signed-out"];

  if (login === "required") {
    return "Please sign in with the email you paid with to open the tool.";
  }
  if (signedOut === "1") {
    return "You're signed out. Sign back in anytime with your email while your access is active.";
  }
  if (access === "expired") {
    return "Your 7-day access has ended. Grab another pass below to keep going.";
  }
  if (checkout === "cancelled") {
    return "Checkout was cancelled — no charge was made.";
  }
  if (checkout === "unpaid") {
    return "That payment didn't go through. No worries, try again below.";
  }
  if (checkout === "error") {
    return "Something went wrong confirming your payment. Try again, or reach out if it keeps happening.";
  }
  return null;
}

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const notice = getNotice(await searchParams);

  return (
    <main className="landing method-landing">
      <div className="landing-content">
        <div className="method-brandbar"><span className="method-brand">MHC<span>Scripts</span></span><a href="#access">Get access <span aria-hidden="true">↗</span></a></div>
        <header className="landing-hero">
          <p className="landing-eyebrow">POWERED BY THE MIDNIGHT METHOD™</p>
          <h1>Stop wondering what to post.</h1>
          <p>
            Create ready-to-film video scripts tailored to your business using
            the proprietary content framework developed by Midnight Hour Creative.
          </p>
          <a className="cta-button hero-cta" href="/api/checkout">Get 7-Day Access — $7</a>
        </header>
        <MethodPreview />
        <section id="access" className="landing-panel landing-offer" aria-label="Get access">
          {notice && <p className="landing-notice">{notice}</p>}
          <a href="/api/checkout" className="cta-button">
            Get 7-Day Access — $7
          </a>
          <div className="landing-signin">
            <AccessLogin />
          </div>
        </section>
        <section className="landing-panel landing-method">
          <p className="landing-eyebrow">THE MIDNIGHT METHOD™</p>
          <h2>Our method. Your business.</h2>
          <p>
            The Midnight Method™ is Midnight Hour Creative&apos;s proprietary
            approach to content creation. It starts with understanding your
            business, identifying your ideal customer and crafting messaging
            that speaks directly to them.
          </p>
          <p>
            MHC Scripts brings that approach into an AI-powered tool for business
            owners who want to create their own content. Your scripts cover
            promotional, educational, customer proof, personal story and
            engagement content, based on the information you provide.
          </p>
        </section>
      </div>
    </main>
  );
}
