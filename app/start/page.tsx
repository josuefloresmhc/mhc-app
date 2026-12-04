import type { Metadata } from "next";
import styles from "./campaign.module.css";

export const metadata: Metadata = {
  title: "Video Scripts for Business Owners | MHC Scripts",
  description: "Know what to say in your next business video. Create personalized, ready-to-film scripts using the Midnight Method™. Get seven days of access for $7.",
};

const steps = [
  { title: "Tell us about your business", description: "Share what you sell, who you help and what makes your business different." },
  { title: "Find the right message", description: "Get an ideal customer profile, 10 personalized opening lines and suggested calls to action." },
  { title: "Choose what works for you", description: "Select your favorite hooks and calls to action. Choose 1–5 scripts at a time and a target length of 15–90 seconds." },
  { title: "Get ready to film", description: "Receive spoken video scripts based on your business and the Midnight Method™." },
];

export default function CampaignPage() {
  return (
    <main className={styles.campaign}>
      <div className={styles.wrap}>
        <header className={styles.brand}>
          <a href="/">MHC Scripts</a>
          <a className={styles.signin} href="/">Already purchased? Sign in</a>
        </header>
        <section className={styles.hero}>
          <p className={styles.eyebrow}>FOR BUSINESS OWNERS · POWERED BY THE MIDNIGHT METHOD™</p>
          <h1>Know your business. Not what to post?</h1>
          <p className={styles.lead}>
            You know your product. You know your customers. But figuring out what to say on camera is another job.
            Create personalized, ready-to-film video scripts for your business without hiring a content team.
          </p>
          <a className={styles.cta} href="/api/checkout">Get 7-Day Access — $7</a>
          <p className={styles.micro}>One-time payment. No monthly subscription.</p>
        </section>
        <section className={styles.panel}>
          <h2>Spend less time figuring out what to say.</h2>
          <p>
            MHC Scripts helps you turn what you already know about your business into content ideas, opening lines and full scripts.
            Instead of starting from a blank page, start with a message built around the people you want to reach.
          </p>
        </section>
        <section aria-labelledby="steps-heading">
          <div className={styles.panel}>
            <p className={styles.eyebrow}>HOW IT WORKS</p>
            <h2 id="steps-heading">From business answers to video scripts.</h2>
            <p>Four steps. You decide what to film.</p>
          </div>
          <ol className={styles.steps}>
            {steps.map((step, i) => (
              <li key={step.title}>
                <span className={styles.number}>0{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className={styles.panel}>
          <p className={styles.eyebrow}>THE MIDNIGHT METHOD™</p>
          <h2>Start with a strategy, not a blank prompt.</h2>
          <p>
            Midnight Hour Creative developed the Midnight Method™ to connect business information, audience needs,
            hooks, content frameworks and calls to action. MHC Scripts brings that proprietary approach into an AI-powered tool
            that adapts to your business.
          </p>
        </section>
        <section className={styles.panel}>
          <p className={styles.eyebrow}>ILLUSTRATIVE SCRIPT · FLORIST</p>
          <h2>Here's what a script can look like.</h2>
          <div className={styles.example}>
            <p><strong>Opening</strong>Not sure what flowers to bring to a baby shower?</p>
            <p><strong>Body</strong>Start with the colors of the celebration. Then think about where the flowers will go. A centerpiece needs a different shape than a bouquet. Those little details help the arrangement feel like part of the occasion.</p>
            <p><strong>Call to action</strong>Send us your event details, and let's talk about your flowers.</p>
          </div>
          <p className={styles.micro}>Written example to illustrate the format, not an actual generated result or customer testimonial.</p>
        </section>
        <section className={`${styles.panel} ${styles.offer}`}>
          <p className={styles.eyebrow}>START CREATING YOUR OWN CONTENT</p>
          <h2>Seven days to put your ideas into words.</h2>
          <span className={styles.price}>$7</span>
          <p>Access your customer profile, hooks, calls to action and customizable video scripts. You film and publish the content yourself.</p>
          <a className={styles.cta} href="/api/checkout">Get 7-Day Access — $7</a>
          <p className={styles.micro}>One-time purchase. Access expires after seven days.</p>
        </section>
        <section className={styles.panel}>
          <h2>Rather have someone handle your content?</h2>
          <p>
            Midnight Hour Creative offers managed content creation for businesses that need help with strategy, filming,
            editing and social media. Explore our services if you would prefer a done-for-you approach.
          </p>
          <a className={styles.secondary} href="https://midnighthourcreative.com/services/the-midnight-method?utm_source=mhcscripts&utm_medium=referral&utm_campaign=script_offer">Explore full-service content creation</a>
        </section>
        <footer className={styles.footer}>MHC Scripts by Midnight Hour Creative</footer>
      </div>
    </main>
  );
}
