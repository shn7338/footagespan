# FootageSpan · NVR and CCTV storage calculator

[Open the NVR storage calculator](https://footagespan.pages.dev/) · [Runnable examples](https://footagespan.pages.dev/tools.json) · [Assumptions](https://footagespan.pages.dev/about)

How long will a recorder keep footage from four continuous cameras and two event-only cameras? What size disk would keep 30 days? FootageSpan answers both questions in the browser or from a local command line. It requires no footage, camera login, network address or account.

**Try an upgrade** · [Open a 2 TB to 8 TB example](https://footagespan.pages.dev/nvr-upgrade#p=%7B%22oldTB%22%3A2%2C%22observedDays%22%3A8%2C%22newTB%22%3A8%2C%22goalDays%22%3A30%2C%22changePct%22%3A25%7D). A full 2 TB recorder with eight days of history would hold 32 days on 8 TB at the current load. Add 25% more recorded data and it drops to 25.6 days, short of a 30-day target.

| Start with | Open | Get |
| --- | --- | --- |
| Camera groups, average Mbps, saved hours, disk and reserve | [Storage planner](https://footagespan.pages.dev/) | GB/day, estimated days, required TB and a capacity comparison |
| A full disk and observed history | [Upgrade estimator](https://footagespan.pages.dev/nvr-upgrade) | Projected days under a different recording load |
| Events, clip length, pre/post roll | [Motion calculator](https://footagespan.pages.dev/motion-recording) | Minutes/day, daily GB and a busier scenario |
| Original file size and seconds | [Bitrate calculator](https://footagespan.pages.dev/clip-bitrate) | Average Mbps including extra stored streams |
| Fixed disk and retention target | [Bitrate budget](https://footagespan.pages.dev/recording-budget) | Main-stream kbps per camera after fixed daily use and extra tracks |
| Different expiry dates for shared recordings | [Frigate storage calculator](https://footagespan.pages.dev/frigate-storage-calculator) | Lower and upper disk estimates by footage age |
| A four-bay recorder and two stages of camera growth | [NVR RAID calculator](https://footagespan.pages.dev/nvr-raid-calculator) | Days per layout, minimum drive counts and minimum TB per drive at both stages |

## Run a plan locally

Node.js 20 or newer. No packages, network requests, keys or install scripts.

```sh
git clone https://github.com/shn7338/footagespan.git
cd footagespan
node --test test.mjs
node cli.mjs plan '{"capacityTB":4,"goalDays":30,"reservePct":10,"groups":[{"count":4,"mbps":4,"hours":24},{"count":2,"mbps":2,"hours":6}]}'
```

This example records 183.6 GB/day. With 3.6 TB usable, estimated history is 19.61 days when rounded to two decimals. The 30-day requirement is 6.12 TB before reserve. The first listed capacity that meets this target is 8 TB. The website truncates displayed days to avoid rounding a shortfall up to a full day.

For an existing recorder, change only the inputs you actually know.

```sh
node cli.mjs upgrade '{"oldTB":2,"observedDays":8,"newTB":8,"goalDays":30,"changePct":25}'
node cli.mjs motion '{"events":100,"clipSeconds":45,"paddingSeconds":15,"windowHours":24,"mbps":4}'
node cli.mjs bitrate '{"sizeMB":300,"seconds":600,"extraKbps":512}'
node cli.mjs budget '{"capacityTB":8,"goalDays":30,"reservePct":10,"fixedGB":108,"count":6,"hours":24,"extraKbps":0}'
```

The first three examples give 25.6 days, 3 GB per day, and 4.512 Mbps respectively. The budget example gives 2,037 kbps per camera. A budget with no space left returns zero kbps and reports any excess as `deficitGB`. You can also pipe JSON on stdin. Invalid numbers exit with a nonzero code. Find the full input examples, ranges and sample output at [tools.json](https://footagespan.pages.dev/tools.json). The CLI also returns comparison rows for plan and upgrade.

## For agents and integrations

[Download the standalone skill](https://github.com/shn7338/footagespan/releases/latest/download/nvr-storage.zip) or copy only [skills/nvr-storage](skills/nvr-storage). Extract to a new directory. From inside `nvr-storage`, run these commands with Node.js 20 or newer.

```sh
node --test scripts/check.mjs
node scripts/cli.mjs plan --example --link
```

Drop `--example` to read your own JSON from stdin. The optional `--link` flag returns an `editUrl` for the matching web calculator alongside the usual results. It uses only the calculator’s numeric fields and never opens the link. Anyone with the link can read those numbers. The browser can change the assumptions, print a report or export CSV. The offline script has no ads and makes no network requests.

From the full repository, the same flags work with `node cli.mjs`. You can also import `compute` from `lib/plan.mjs`. The site has no POST endpoint. See [SKILL.md](skills/nvr-storage/SKILL.md) for the input checklist, examples and limits.

## Four-bay NVR example

Run `node cli.mjs raid --example --link` in the checkout or `node scripts/cli.mjs raid --example --link` in the portable skill (v1.3.0 or later).

Six cameras today, fourteen later, all storing 6 Mbps for 24 hours a day. The goal is 30 days with a 10% reserve. A pair of 12 TB disks in RAID 1 is too small today. Three 12 TB disks in RAID 5 fit today, and four in RAID 5 fit later. The first stage drives the minimum for a mirror followed by a four-disk RAID 5 (12.96 TB per disk). Starting with three disks in RAID 5 shifts the minimum to the second stage (10.08 TB per disk).

Check the `layouts` array for both stages, including RAID 6 and RAID 10 at four disks. Each row describes a separate new array. A `null` minimum drive count means none of the modeled layouts fits. The comparison assumes equal disks without a hot spare. Verify model support, backups and migration options separately.

## Frigate retention example

Use `node cli.mjs retention --example --link` in the source checkout or `node scripts/cli.mjs retention --example --link` inside the extracted skill (v1.2.0 or later).

Six 5 Mbps cameras keep two days of continuous footage, ten days of motion, 21 days of detections and 45 days of alerts. A 2.5 TB disk with a 10% reserve might fit. If the motion, detection and alert shares are 30%, 6% and 4%, the example needs 2.1672 to 2.6136 TB of total capacity including that reserve. The range reflects unknown overlap among shared segments. Check the `bands` field to see which rules are still active at each age. This independent calculator has no connection to a running recorder.

## Limits

- Decimal TB, GB, MB and Mbps. Use the average combined rate of **saved** streams, including additional tracks only once. Daily GB = sum of cameras × Mbps × hours × 0.45.
- Use storage after RAID. Choose an explicit reserve. The 10% default is illustrative. A measured overwrite cycle already incorporates overhead.
- The motion estimate caps summed clips at the recording window. Overlapping events, changing scenes and separate retention limits can change real results.
- No guarantee of disk compatibility, recorder throughput, image quality, evidence availability or regulatory retention. Check the hardware documentation.
- To build the static files, run `node build.mjs`. Serve `dist/` on a static host with extensionless HTML routes. A default build has no advertising scripts or site verification data.

## Worked examples and feedback

[Four cameras on 2 TB](https://footagespan.pages.dev/four-cameras) · [30-day recording budget](https://footagespan.pages.dev/recording-budget) · [Missing days](https://footagespan.pages.dev/missing-days)

[Report a calculation issue](https://github.com/shn7338/footagespan/issues/new) with synthetic inputs. Never post camera locations, footage or credentials. [Commercial sponsorship inquiries](https://footagespan.pages.dev/sponsor) are separate from calculation results.

