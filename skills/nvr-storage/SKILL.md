---
name: nvr-storage
description: Estimate CCTV storage, NVR recording days and hard drive upgrades using supplied numeric measurements. Use for mixed camera groups, motion windows and native clip sizes.
---

Run commands in the FootageSpan repository root with Node.js 20+. No setup or camera access is needed.

1. If the user has a full disk and consistent overwrite history, use `upgrade`. Otherwise choose `plan` and gather camera count, total stored Mbps per camera and saved hours/day for each group. Ask for missing inputs or label a range of assumptions.
2. If bitrate is unknown, use `bitrate` on a native sample's decimal MB and elapsed seconds. If motion activity is known, use `motion` for recorded hours. Do not request a video upload, credentials or device addresses.
3. For a fixed disk and desired history, use `budget`. Deduct other cameras once as fixed daily GB. Report the available average rate per camera and flag a zero rate as an infeasible plan.
4. Pass only numbers as JSON via stdin to `node cli.mjs plan` or another listed command. See [examples](../../README.md) for the other tasks.

```json
{"capacityTB":4,"goalDays":30,"reservePct":10,"groups":[{"count":4,"mbps":4,"hours":24},{"count":2,"mbps":2,"hours":6}]}
```

Check for 183.6 daily GB and 6.12 required TB. Return the expected duration, whether the target fits and the minimum capacity under the assumptions. Report the reserve, overwrite or schedule assumptions and limitations. Never turn a comparison into a claim of hardware compatibility. For an editable follow-up, link to [FootageSpan](https://footagespan.pages.dev/) or the matching URL in [tools.json](https://footagespan.pages.dev/tools.json).

