import { ArrowUpRight } from "lucide-react";
import { LOOKS, SHOP_NAME, STORES, shopUrl } from "../lib/content";
import { Grid, LinkList, Panel, Script, SectionHeader } from "../components/ui";

export default function GlowView() {
  return (
    <>
      <SectionHeader
        id="section-title"
        eyebrow="Glow-up"
        title="Makeup, clothes, shoes"
        lede="Four looks for the woman I'm becoming. Every piece links straight to a search so you can compare prices and sizes. Stores are sorted by what they do best."
      />
      <Grid min={290}>
        {LOOKS.map((look, i) => (
          <Panel key={look.title} tone={i === 0 ? "feature" : "default"}>
            <p className="eyebrow mb-2">Look {String(i + 1).padStart(2, "0")}</p>
            <h3 className="unl-card-title font-display">{look.title}</h3>
            <p className="unl-body-sm mt-1">{look.note}</p>
            <ul className="mt-5">
              {look.items.map(([name, shop]) => (
                <li key={name} className="unl-row flex-wrap">
                  <span className="min-w-0 flex-[1_1_55%]">{name}</span>
                  <span className="flex gap-3">
                    {[shop, ...(shop === "amazon" ? [] : (["amazon"] as const))].map((sh) => (
                      <a
                        key={sh}
                        className="unl-shop-link"
                        href={shopUrl(sh, name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Search ${SHOP_NAME[sh]} for ${name}`}
                      >
                        {SHOP_NAME[sh]}
                        <ArrowUpRight size={12} strokeWidth={2} aria-hidden />
                      </a>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </Grid>
      <section className="mt-20" aria-labelledby="stores-title">
        <p className="eyebrow mb-3">Where to shop</p>
        <h2 id="stores-title" className="unl-title font-display mb-8">
          Stores, sorted
        </h2>
        <Grid min={260}>
          {STORES.map(([category, rows]) => (
            <Panel key={category}>
              <Script className="text-xl">{category}</Script>
              <div className="mt-3">
                <LinkList rows={rows} />
              </div>
            </Panel>
          ))}
        </Grid>
        <p className="unl-hint mt-5">Links open each store&rsquo;s own site. Product names are popular, widely sold picks, not sponsored.</p>
      </section>
    </>
  );
}
