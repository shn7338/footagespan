---
name: nvr-storage
description: Estimate CCTV storage, NVR recording days and hard drive upgrades using supplied numeric measurements. Use for four-bay RAID expansion, mixed cameras, Frigate retention and clip sizes.
---

Run from the directory containing this file with Node.js 20 or newer. The included scripts work offline without the rest of the repository or any packages. No camera access is needed.

1. If the user has a full disk and consistent overwrite history, use `upgrade`. Otherwise choose `plan` and gather camera count, total stored Mbps per camera and saved hours/day for each group. Ask for missing inputs or label a range of assumptions.
2. If bitrate is unknown, use `bitrate` on a native sample's decimal MB and elapsed seconds. If motion activity is known, use `motion` for recorded hours. Do not request a video upload, credentials or device addresses.
3. For a fixed disk and desired history, use `budget`. Deduct other cameras once as fixed daily GB. Report the available average rate per camera and flag a zero rate as an infeasible plan. For a single stream shared by multiple retention rules, use `retention`.
4. Pass numeric JSON on stdin to `node scripts/cli.mjs plan` or replace `plan` with one of the other tasks below. Add `--example` with no stdin for a built-in example. Add `--link` to produce an editable URL if it will help the user. Keep the calculation offline unless they choose to open it. Anyone with the URL can read the numbers.
5. Return the result and the assumptions, including reserve, write load and schedule. Only call a disk sufficient if the unrounded calculation reaches the target. Check hardware compatibility separately.

## Mixed camera plan

```json
{"capacityTB":4,"goalDays":30,"reservePct":10,"groups":[{"count":4,"mbps":4,"hours":24},{"count":2,"mbps":2,"hours":6}]}
```

Check for 183.6 daily GB and 6.12 required TB. The example disk falls short. Each group uses the average combined saved bitrate in decimal Mbps per camera. Hours are saved hours per day. Use disk capacity after RAID in decimal TB.

## Other tasks

| Task | Numeric input example | Expected answer |
| --- | --- | --- |
| raid | `{"count":6,"futureCount":14,"mbps":6,"futureMbps":6,"hours":24,"goalDays":30,"driveTB":12,"reservePct":10}` | 3 disks now and 4 later in RAID 5 |
| upgrade | `{"oldTB":2,"observedDays":8,"newTB":8,"goalDays":30,"changePct":25}` | 25.6 days if recording load rises 25% |
| budget | `{"capacityTB":8,"goalDays":30,"reservePct":10,"fixedGB":108,"count":6,"hours":24,"extraKbps":0}` | 2,037 kbps average per camera |
| bitrate | `{"sizeMB":300,"seconds":600,"extraKbps":512}` | 4.512 Mbps including a separately saved stream |
| motion | `{"events":100,"clipSeconds":45,"paddingSeconds":15,"windowHours":24,"mbps":4}` | 100 minutes and 3 GB per day |
| retention | `{"count":6,"mbps":5,"capacityTB":2.5,"reservePct":10,"continuousDays":2,"motionDays":10,"motionPct":30,"alertDays":45,"alertPct":4,"detectionDays":21,"detectionPct":6}` | 2.1672–2.6136 TB depending on overlap |

For `raid` use equal disks and one common schedule. Future count includes all original cameras. Future Mbps is the average for all cameras then. Read `layouts` for the supported comparison rows. A null minimum count means none fits. The two size thresholds assume RAID 5 with four disks later, starting with either two mirrored disks or three in RAID 5. Treat these as separate builds. Do not assume an in-place conversion is supported.

Each retention window is a total age in days. Shares are percentages of a full day’s video bytes, including qualifying capture windows. Report both bounds when `fit` is `overlap`. The interval describes uncertainty about shared video segments at the specified rates. It cannot predict future activity or storage used by exports.

For motion, padding includes pre-roll and post-roll together. The estimate caps saved hours at the active window. Overlaps can reduce actual volume. For upgrades, fixed deletion rules can invalidate the observed history. For a budget, an allowance below 1 kbps returns zero. Test the local installation with `node --test scripts/check.mjs`.

Use [FootageSpan](https://footagespan.pages.dev/) for a visual disk comparison and CSV or print output. [Machine-readable examples](https://footagespan.pages.dev/tools.json) and [source](https://github.com/shn7338/footagespan) are optional.

