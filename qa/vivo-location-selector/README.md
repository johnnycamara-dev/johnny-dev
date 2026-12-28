# QA case study — Location selector under Firefox tracking protection

**Investigation date:** 28 December 2026  
**Analyst:** Johnny Camara  
**Type:** Independent exploratory testing and front-end troubleshooting  
**System under test:** [Vivo — Para Você](https://vivo.com.br/para-voce) (public website)  
**Status:** Reproduced in the observed environment; exact underlying cause remains unconfirmed.

## 1. Summary

The city selector in the website header did not open when Firefox's Strict Enhanced Tracking Protection (ETP) was active. Temporarily disabling tracking protection for the site restored the ability to open the selector and change the city manually. Re-enabling Strict protection reproduced the failure. A subsequent test with Standard protection also allowed manual city selection.

This was an independent portfolio exercise conducted through ordinary browser interactions and local developer tools. It was not commissioned by Vivo, did not modify the website or its servers, and does not constitute a security vulnerability report.

## 2. Environment and scope

- Windows 11 desktop environment
- Mozilla Firefox (exact browser version not recorded)
- Enhanced Tracking Protection: Strict, disabled for the site, and Standard
- uBlock Origin: toggled during isolation testing
- Public consumer landing page, without authentication
- Firefox Developer Tools: Inspector, Console, Network and Debugger

The test focused on the manual city-selection control. Other header links were used as limited comparison checks, not as a complete site-wide test. The checkout and purchase flows were not tested.

## 3. Defect report

| Field | Details |
| --- | --- |
| ID | QA-VIVO-001 |
| Title | Manual location selector fails to open with Strict tracking protection |
| Category | Functional / browser privacy compatibility |
| Suggested severity | Medium — regional offer selection may be impaired; purchasing impact was not established |
| Reproducibility | Repeated in the tested Firefox environment |
| Expected result | Clicking the location selector opens the city picker; choosing a supported city updates the header |
| Actual result | With Strict protection active, clicking the selector does not visibly open the picker |
| Observed mitigation | Standard protection allowed the selector to work in the tested session |

### Steps to reproduce

1. Open the public Vivo consumer page in Firefox with Strict ETP active.
2. Wait for the page to finish loading.
3. Click the header control labelled “Ofertas para” followed by the currently displayed city.
4. Check whether the city picker opens.
5. As a controlled comparison, temporarily disable ETP for this site, reload the page and repeat the manual interaction.
6. Type and select a different supported city; verify that the displayed city updates.
7. Re-enable Strict protection, reload and repeat the original interaction.
8. Compare the behaviour with Standard ETP active.

Automatic location detection and cookie-consent prompts are not sufficient evidence of success. The manual picker must open and the user must be able to select a city.

## 4. Test results

The following results summarise the observed manual tests; they are not an exhaustive browser compatibility matrix.

| Test | Browser condition | Observed result |
| --- | --- | --- |
| T01 | Strict ETP active; uBlock Origin enabled | **FAIL** — picker did not open |
| T02 | Strict ETP active; uBlock Origin disabled | **FAIL** — disabling the extension alone did not resolve the issue |
| T03 | ETP disabled for the site | **PASS** — picker opened and manual city selection worked |
| T04 | Strict ETP re-enabled after the working test | **FAIL** — original behaviour returned |
| T05 | Standard ETP active | **PASS** — manual city selection worked and the header displayed the selected city |

T03 and T04 form a reversal test that strengthens the association with the browser privacy setting. T05 establishes that the observed failure did not require disabling all tracking protection. The selected city was verified in the header after successful interactions.

## 5. Investigation and evidence

### DOM and interaction

The location control appeared to use JavaScript rather than a conventional navigation link. Inspection and source searching identified the `new_compass` controller and the `.change-compass` selector. Other header navigation controls responded to clicks, so the investigation narrowed towards the location component rather than assuming a general input failure.

### Console and network

The browser recorded failed network requests and errors associated with Adobe data collection / Adobe Target. The Network panel showed blocked tracking requests to the Adobe Edge endpoint, and the Console showed failed requests, a rejected promise and a cross-origin request failure with no HTTP status.

These observations were useful for forming a hypothesis, not for attributing blame. No direct causal dependency between those requests and the location control was established. A cross-origin error without a status does not by itself prove a server-side CORS misconfiguration.

### Debugger

The minified application bundle was examined through the browser debugger using source search and pretty-printing. Relevant identifiers included `openNewCompass` and `changeCompass`.

- With Strict protection active, the tested breakpoint in the click-handler registration path was not reached during the observed reload.
- After disabling ETP for the site, the debugger paused at the same registration breakpoint.
- The click callback was also inspected when investigating the non-responsive control.

This supports an initialization or event-binding hypothesis: a prerequisite may not complete under the stricter privacy configuration. It does not establish exactly which prerequisite failed or whether the blocked analytics requests caused that failure.

### Evidence handling

Original screenshots were collected during the manual investigation. This public case study contains only a text summary; raw captures are not published because browser screenshots may contain unrelated browsing details and request identifiers.

## 6. Recommended engineering follow-up

- Reproduce with a clean Firefox profile and record the exact version, OS and ETP configuration.
- Verify that the location component's initialization and event binding do not depend on optional analytics or personalisation services.
- Ensure failed optional requests are handled gracefully and the manual picker remains usable.
- Add regression coverage for fresh sessions, different consent states, blocked optional third-party requests and the manual city-selection flow.
- Expand the test matrix to current supported browsers and privacy configurations.

For the user, Standard ETP was an observed workaround in this session. Permanently disabling privacy protection is not the proposed product fix.

## 7. Limitations and conclusion

This was a manual black-box investigation in one browser environment on one date. No automated test suite, controlled cross-browser comparison, fresh-profile test or website-side code fix was completed. The precise root cause remains open; current website behaviour may differ following future releases.

The exercise demonstrated reproducible defect isolation, hypothesis testing, controlled configuration changes, DOM inspection, network and console analysis, breakpoint debugging and evidence-based QA documentation.

The strongest supported finding is a functional compatibility issue associated with Strict Firefox tracking protection in the tested environment — not a confirmed vulnerability or a verified defect in Adobe's services.
