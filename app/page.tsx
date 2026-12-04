import AccessLogin from "./components/AccessLogin";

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
    <main className="landing">
      <div className="landing-content">
        <p style={{ color: "#2d57e5", fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 12 }}>POWERED BY THE MIDNIGHT METHOD™</p>
        <h1>Stop wondering what to post.</h1>
        <p>
          Create ready-to-film video scripts tailored to your business using
          the proprietary content framework developed by Midnight Hour Creative.
        </p>
        <div style={{ textAlign: "left", marginBottom: 24 }}>
          <h2 style={{ fontSize: "1.2rem", marginBottom: 8 }}>Know who to target. Know what to say.</h2>
          <ul style={{ paddingLeft: 22, lineHeight: 1.7 }}>
            <li>Identify your ideal customer.</li>
            <li>Get 10 opening lines tailored to your audience.</li>
            <li>Choose your hooks and calls to action.</li>
            <li>Choose 1–5 scripts per generation, with video lengths from 15 to 90 seconds.</li>
          </ul>
        </div>
        {notice && <p className="landing-notice">{notice}</p>}
        <a href="/api/checkout" className="cta-button">
          Get 7-Day Access — $7
        </a>
        <div className="landing-signin">
          <AccessLogin />
        </div>
        <section style={{ marginTop: 40, textAlign: "left" }}>
          <h2 style={{ fontSize: "1.35rem" }}>Our method. Your business.</h2>
          <p style={{ fontSize: "1rem", marginBottom: 16 }}>
            The Midnight Method™ is Midnight Hour Creative&apos;s proprietary
            approach to content creation. It starts with understanding your
            business, identifying your ideal customer and crafting messaging
            that speaks directly to them.
          </p>
          <p style={{ fontSize: "1rem", marginBottom: 16 }}>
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
