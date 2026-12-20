import { APPS } from "../lib/content";
import { Grid, LinkList, Panel, Script, SectionHeader } from "../components/ui";

export default function AppsView() {
  return (
    <>
      <SectionHeader
        id="section-title"
        eyebrow="Apps"
        title="My apps, sorted"
        lede="The short list. One or two for each part of life, so your phone works for you instead of distracting you."
      />
      <Grid min={260}>
        {APPS.map(([category, rows]) => (
          <Panel key={category}>
            <Script className="text-xl">{category}</Script>
            <div className="mt-3">
              <LinkList rows={rows} />
            </div>
          </Panel>
        ))}
      </Grid>
    </>
  );
}
