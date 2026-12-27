# 11. Plans: content and preset sources

**Status: data only.** The Plans page that shows this content ships in a later release of Ready Home 0.7. This page documents what the data files contain, where the country values come from and how they are kept correct. It does not describe a feature you can use yet.

Ready Home ships two data files inside the integration. Nothing is downloaded: the integration makes no network request for plans.

| File | Holds |
|------|-------|
| `custom_components/ready_home/plan_content.json` | The household plan and six scenario plans (flood, fire, power outage, earthquake, heatwave, winter storm): headings, short general guidance, fields to fill in and "do now" lists, in English and Dutch. Content version `2026-12-27.1`. |
| `custom_components/ready_home/plan_presets.json` | Starting values per country: emergency numbers, official warning services, radio and information links, each with a source and the date the page was checked. Presets version `2026-12-27.1`. |

## How values are chosen

- A value is only included when the official page that states it was **opened and read** on the access date below. A value that could not be checked is left out, so an empty field means "not verified yet", never "none exists".
- A country without presets, and **Other**, shows empty fields. Ready Home never takes a value from a neighbouring country, from the EU or from a language.
- You can always add your own values (for example a local radio frequency) and hide a preset that does not apply. Your own values are stored separately from the presets, so a corrected preset reaches you without touching what you typed.
- The guidance texts are general and written in our own words. **Always follow the instructions of your local authorities and emergency services first**, and check every number and service against your local authority.

## Sources and access dates

| Id | Source | Page | Accessed |
|----|--------|------|----------|
| `eu_112` | Your Europe: emergency | <https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm> | 2026-12-25 |
| `nl_alert` | Rijksoverheid: What is NL-Alert? | <https://www.rijksoverheid.nl/onderwerpen/veiligheidsregios-en-crisisbeheersing/vraag-en-antwoord/wat-is-nl-alert> | 2026-12-25 |
| `nl_radio` | Denk Vooruit: television and radio | <https://www.denkvooruit.nl/risico/zo-krijg-je-een-waarschuwing/televisie-en-radio> | 2026-12-25 |
| `nl_siren` | Rijksoverheid: What to do when the siren sounds | <https://www.rijksoverheid.nl/onderwerpen/veiligheidsregios-en-crisisbeheersing/vraag-en-antwoord/wat-moet-ik-doen-als-de-sirene-gaat> | 2026-12-25 |
| `nl_disaster` | Rijksoverheid: What to do in a disaster | <https://www.rijksoverheid.nl/onderwerpen/veiligheidsregios-en-crisisbeheersing/vraag-en-antwoord/wat-moet-ik-doen-bij-een-ramp> | 2026-12-25 |
| `de_warn` | Warnung.bund.de (BBK) | <https://warnung.bund.de> | 2026-12-25 |
| `at_alert` | Federal Ministry of the Interior (AT): AT-Alert | <https://www.bmi.gv.at/204/at-alert> | 2026-12-25 |
| `be_alert` | BE-Alert | <https://www.be-alert.be/en> | 2026-12-25 |
| `fi_112` | 112 Suomi (Emergency Response Centre Agency) | <https://112.fi/en> | 2026-12-25 |
| `se_mcf` | MCF: About the warning and information systems | <https://www.mcf.se/en/advice-for-individuals/civil-defence-shelters-evacuation-and-warning-systems/public-service-announcement-and-other-varnings/about-the-warning--and-information-systems/> | 2026-12-25 |
| `us_alerts` | Ready.gov: Alerts | <https://www.ready.gov/alerts> | 2026-12-25 |
| `us_nwr` | National Weather Service: NOAA Weather Radio | <https://www.weather.gov/nwr> | 2026-12-25 |
| `ca_alert_ready` | Alert Ready: Wireless alerts | <https://alertready.ca/wireless/> | 2026-12-25 |
| `ca_911` | Parks Canada: Emergency contacts | <https://parks.canada.ca/voyage-travel/securite-safety/urgence-emergency> | 2026-12-27 |
| `uk_alerts` | GOV.UK: Emergency Alerts | <https://www.gov.uk/alerts> | 2026-12-25 |
| `uk_999` | NHS: When to call 999 | <https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/when-to-call-999/> | 2026-12-27 |
| `au_000` | NSW Government: Emergency | <https://www.nsw.gov.au/emergency> | 2026-12-27 |
| `ch_emergency` | ch.ch: Emergencies and danger | <https://www.ch.ch/en/safety-and-justice/emergencies-and-danger/> | 2026-12-27 |
| `ch_alertswiss` | Alertswiss (BABS) | <https://www.alert.swiss/> | 2026-12-27 |

## What each country has

`yes` means the file has at least one value in that list for the country. Every other country code that Ready Home supports has no presets yet.

| Country | Checked | Emergency numbers | Warning services | Radio | Information links |
|---------|---------|-------------------|------------------|-------|-------------------|
| AT | 2026-12-25 | yes | yes | - | - |
| BE | 2026-12-25 | yes | yes | - | - |
| BG | 2026-12-25 | yes | - | - | - |
| HR | 2026-12-25 | yes | - | - | - |
| CY | 2026-12-25 | yes | - | - | - |
| CZ | 2026-12-25 | yes | - | - | - |
| DK | 2026-12-25 | yes | - | - | - |
| EE | 2026-12-25 | yes | - | - | - |
| FI | 2026-12-25 | yes | yes | - | - |
| FR | 2026-12-25 | yes | - | - | - |
| DE | 2026-12-25 | yes | yes | - | - |
| GR | 2026-12-25 | yes | - | - | - |
| HU | 2026-12-25 | yes | - | - | - |
| IE | 2026-12-25 | yes | - | - | - |
| IT | 2026-12-25 | yes | - | - | - |
| LV | 2026-12-25 | yes | - | - | - |
| LT | 2026-12-25 | yes | - | - | - |
| LU | 2026-12-25 | yes | - | - | - |
| MT | 2026-12-25 | yes | - | - | - |
| NL | 2026-12-25 | yes | yes | yes | yes |
| PL | 2026-12-25 | yes | - | - | - |
| PT | 2026-12-25 | yes | - | - | - |
| RO | 2026-12-25 | yes | - | - | - |
| SK | 2026-12-25 | yes | - | - | - |
| SI | 2026-12-25 | yes | - | - | - |
| ES | 2026-12-25 | yes | - | - | - |
| SE | 2026-12-25 | yes | yes | yes | - |
| GB | 2026-12-27 | yes | yes | - | - |
| US | 2026-12-25 | - | yes | yes | - |
| CA | 2026-12-27 | yes | yes | - | - |
| AU | 2026-12-27 | yes | - | - | - |
| CH | 2026-12-27 | yes | yes | - | - |

Not every value is available everywhere: for example no emergency number is included for the United States because the official page could not be read when the data was checked.

## Correcting or adding a value

A correction is a data-only change: edit the value in `plan_presets.json`, its source and access date, and the reviewed copy in `tests/fixtures/plan_presets_approved.json`, then ship it in a patch release. To report a wrong or missing value, open an issue at <https://github.com/tempi-marathon/ha-ready-home/issues> with the official page that states the correct value. Sources are re-checked at least once a year.
