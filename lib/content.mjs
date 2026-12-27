import {examples, encodePlan} from './examples.mjs';
const planLink=(mbps,count,capacityTB,goalDays,reservePct=10,hours=24)=>encodePlan('plan',{capacityTB,goalDays,reservePct,groups:[{count,mbps,hours}]});
export const repo='https://github.com/shn7338/footagespan';
export const links={
  raid:'Four-bay RAID planner',
  plan:'NVR storage calculator',upgrade:'Hard drive upgrade',motion:'Motion recording',bitrate:'Clip bitrate',
  retention:'Frigate retention windows',
  '/four-cameras':'Four cameras on 2 TB','/missing-days':'Troubleshoot short retention',budget:'Bitrate budget for a fixed disk'
};
export const copy={
 raid:{
  title:'NVR RAID Calculator for 2, 3 or 4 Drives | Recording Days',
  heading:'Four-bay NVR RAID calculator',
  lead:'How many drives do you need now and after adding cameras? Check the same drive size in five arrays and see which ones reach your recording target.',
  form:'Two camera counts',
  hint:'Future total includes existing cameras. Use the average Mbps stored per camera across the whole system at each stage.',
  note:'Use equal-size drives, decimal TB and the same daily schedule in both stages. Reserve applies after mirroring or parity.',
  article:`<h2>Six cameras now, fourteen later</h2>
  <p>Suppose you want 30 days of recordings at both stages. Each camera saves an average of 6 Mbps, day and night. The six cameras write 388.8 GB a day. With 10% of the array held back, the recorder needs 12.96 TB before that reserve.</p>
  <p>Two 12 TB drives in a mirror contribute 12 TB together. With 10.8 TB left for video, the oldest recording is less than 28 days old. Three 12 TB drives in RAID 5 contribute 24 TB, enough for over 55 days.</p>
  <p>Fourteen cameras write 907.2 GB a day. Four 12 TB drives in RAID 5 leave 32.4 TB for video and cover 35 full days. With RAID 6 or RAID 10, the same four disks leave 21.6 TB, less than 24 days. The choice of layout matters as much as filling the last bay.</p>
  <h2>Can two bigger drives save a bay today?</h2>
  <p>A pair today and a four-drive RAID 5 later require at least 12.96 TB per drive in this example. The initial mirror sets the limit. For three drives now and four later, both in RAID 5, the larger requirement comes later, at 10.08 TB per drive. Round up to a supported size. <a href="${encodePlan('raid',{...examples.raid,driveTB:16})}">Compare the same plan with 16 TB drives →</a></p>
  <p>To compare quotes, multiply the price of the larger drive by two and the price of the smaller one by three. Then compare the cost of all four drives for each option. Check future availability, power use and any migration costs separately.</p>
  <h2>How the comparison works</h2>
  <p>We multiply cameras by saved Mbps, saved hours per day and 0.45 to get daily decimal GB. For two mirrored disks, one disk’s capacity holds data. RAID 5 uses the equivalent of one disk for parity, RAID 6 uses two, and the four-drive RAID 10 shown here uses half the raw capacity. We apply the reserve once and divide remaining GB by daily GB.</p>
  <p>Compare each layout as a fresh array. An empty bay does not mean your recorder supports a particular expansion or a change of RAID level. Some systems require a rebuild or a separate copy of all recordings. Confirm the procedures and per-drive limits with the manufacturer. RAID is not a backup. There is no hot spare, mixed-size pool or vendor-specific hybrid mode in this comparison.</p>
  <p>Check the <a href="https://kb.synology.com/en-global/DSM/tutorial/What_RAID_type_is_best_for_my_storage">Synology RAID capacity table</a> and <a href="https://help.ui.com/hc/en-us/articles/12395353544727-Storage-Protection-and-Data-Redundancy-in-UniFi-RAID">UniFi protection modes</a> for examples of hardware differences. This independent calculator does not connect to your equipment.</p>`
 },
 retention:{
  title:'Frigate Storage Calculator for Motion, Alerts and Detections',
  heading:'Frigate storage calculator',
  lead:'Size a recording disk when motion, alerts and detections expire on different days. See how shared footage changes the answer.',
  form:'Recording windows',
  hint:'Enter the total age limit for each rule. Set days to 0 to turn a rule off. A share is the fraction of a full day’s video that rule keeps.',
  note:'Use the recording stream bitrate. Include any saved audio. These are example inputs for cameras with similar activity, not Frigate defaults.',
  article:`<h2>Will a 2.5 TB pool be enough?</h2>
  <p>Six cameras saving 5 Mbps each would write 324 GB in a full day. Keep every segment for two days, motion for ten, detections for 21 and alerts for 45. A 2.5 TB pool with 10% reserved leaves 2,250 GB for clips. In the example this falls between two plausible storage totals.</p>
  <p>Look at a clip recorded five days ago. Motion covers 30% of a typical day, detection 6% and alerts 4%. If the last two groups fall entirely inside the first, they add no extra space at this age. If they cover different moments, the total can reach 40%. The difference is 32.4 GB per day for the eight days in this band.</p>
  <p>After the motion rule expires, only detections and alerts apply. After 21 days the alert rule stands alone. Counting each band once gives 1,950.48 to 2,352.24 GB. At the upper estimate the pool is short by 102.24 GB of usable space. <a href="${encodePlan('retention',{...examples.retention,capacityTB:3})}">Try the same schedule with 3 TB →</a></p>
  <h2>What if I know the rules share footage?</h2>
  <p>For each age band we take the largest qualifying share as the minimum. The maximum is the sum of the qualifying shares, capped at 100%. These are bounds given your inputs. They are not a prediction of tomorrow’s activity.</p>
  <p>If you know both alert and detection segments always contain motion, use the motion share alone while the motion rule covers those segments. After motion expires, the two smaller sets can still overlap. The upper estimate deliberately leaves room for separate clips, such as a capture window that also saves quiet moments.</p>
  <h2>Measure a useful share</h2>
  <p>If one day of continuous footage weighs 40 GB and the same day’s qualifying motion segments weigh 12 GB, use 30%. Check several representative days. If you only have durations, six hours of motion out of 24 is a 25% approximation at constant bitrate. With variable bitrate, busy scenes may use more bytes per minute.</p>
  <p>Use separate runs for cameras with very different schedules and add their unrounded video totals before applying a common reserve. Include other consumers of disk space separately, such as exports, snapshots and databases. This tool does not connect to your recorder, read configuration files or model early deletion under disk pressure.</p>
  <p>For rule behavior and capture modes, see the <a href="https://docs.frigate.video/configuration/record/">Frigate recording documentation</a>. FootageSpan is an independent calculator. For a single schedule use the <a href="/">standard NVR planner</a>.</p>`
 },
 plan:{
  title:'NVR Storage Calculator for CCTV Recording Days & HDD Size',
  heading:'NVR storage calculator',
  lead:'See how many days your drives can hold. Mix continuous and motion recording, then compare sizes for your target.',
  form:'Camera groups',hint:'Enter the average bitrate saved per camera, including any extra streams. Use 24 hours for continuous recording.',
  note:'Use capacity after RAID. Reserve sets aside space for overhead and changes in activity. Set it to 0 if already accounted for.',
  article:`<h2>What goes into a recording day?</h2>
 <p>A camera saving 4 megabits each second writes half a megabyte per second. Over 24 hours that adds up to <strong>43.2 GB</strong>. Four identical cameras use 172.8 GB a day. Add two cameras saving 2 Mbps for six hours each and the total rises to 183.6 GB.</p>
 <p class="formula">Daily GB = cameras × Mbps each × saved hours × 0.45</p>
 <p>We add the groups, then divide usable gigabytes by daily gigabytes. Our mixed example has 3,600 GB available on a 4 TB disk with a 10% reserve. That gives about 19.6 days. Keeping 30 days needs 5,508 GB of footage space, or 6.12 TB before the reserve.</p>
 <h2>Which number should I enter?</h2>
 <ul><li><b>Bitrate.</b> If the recorder shows 4,096 kbps, enter 4.096 Mbps. A setting called “maximum” gives a high-use scenario for that stream. For a more representative average, <a href="/clip-bitrate">measure a native clip</a>.</li>
 <li><b>Hours.</b> A camera armed all day may save just 90 minutes of motion. Enter 1.5 hours. Use the <a href="/motion-recording">event calculator</a> if you only know the clip count.</li>
 <li><b>Capacity.</b> Use decimal TB as printed on a drive. Enter 0.256 for 256 GB. Two mirrored 4 TB drives contribute about 4 TB before overhead.</li></ul>
 <h2>What if storage rules overlap?</h2>
 <p>Some systems keep continuous video for a few days, then keep event segments longer. A segment that qualifies for both rules still occupies space once. Use the <a href="/frigate-storage-calculator">Frigate storage calculator</a> to compare short continuous history with longer motion, alert and detection windows.</p>
 <h2>Can I keep the same drive?</h2>
 <p>If you already have a full disk, the fastest check is the age of the oldest uninterrupted recording. <a href="/nvr-upgrade">Estimate an upgrade from playback history</a> without guessing a codec or resolution. Check that a fixed deletion schedule is not limiting history first.</p>
 <p>“All streams on” adds the entered bitrates at once. A recorder can receive live streams even while it saves only events. This sum is an illustration of active video rates, not a peak network rating.</p>`
 },
 upgrade:{
  title:'NVR Hard Drive Upgrade Calculator From Actual Recording Days',
  heading:'NVR hard drive upgrade',
  lead:'Use the history on a full disk to predict what a larger drive would change. No bitrate lookup needed.',
  form:'Playback history',hint:'Find the oldest available recording after the disk has started overwriting. Use the same storage units for both drives.',
  note:'Leave the change at zero for the same cameras and schedules. Adding a fifth identical camera to four increases volume by 25%.',
  article:`<h2>Start with the oldest playable footage</h2><p>Open the recorder’s timeline on a channel that records continuously. Find the first playable minute and compare it with the newest minute. Measure elapsed time, including partial days. For eight days and twelve hours enter 8.5.</p>
  <p class="formula">New days = old days × (new TB ÷ old TB) ÷ (1 + change % ÷ 100)</p>
  <p>A full 2 TB recorder holding eight days should hold about 32 days on 8 TB if the recording load stays the same. With 25% more recorded data the estimate falls to 25.6 days. To hit 30 days under that heavier load you would need 9.375 TB.</p>
  <h2>When the ratio breaks down</h2><p>A seven-day deletion rule still deletes at seven days. An empty drive with three days of recordings only tells you when it was installed. A camera that missed a week may make the disk look much more efficient than it actually is. For these cases, use the <a href="/">stream-based calculator</a>.</p>
  <p>Compare equivalent capacity. If the current and proposed arrays have different parity or reservations, use actual space available for recording on both. Daily volume here is capacity divided by age and includes any unavailable space you left in those capacities.</p>
  <h2>Before ordering a drive</h2><p>Confirm the exact recorder hardware revision, maximum supported capacity per bay, compatible drive list and whether a second disk expands the recording pool. A mirrored pair improves redundancy without doubling history. Recheck the oldest recording after the new disk completes a full cycle.</p>`
 },
 motion:{
  title:'Motion Recording Storage Calculator With Pre- and Post-Roll',
  heading:'Motion recording calculator',
  lead:'Turn event counts into recorded minutes and daily storage. See what changes on a day with twice as many events.',
  form:'Events on one camera',hint:'Use a typical day’s event count. Add the seconds saved before and after each event together.',
  note:'If clip lengths already include pre- and post-roll, enter 0 for the extra time. Count only events inside the recording window.',
  article:`<h2>Why a short alert can make a long clip</h2><p>Suppose 100 events each last 45 seconds. If the recorder also saves five seconds before and ten seconds after each event, it keeps 100 minutes a day. At 4 Mbps that is 3 GB. Counting only the alerts would give 2.25 GB.</p>
  <p class="formula">Saved seconds = events × (event seconds + extra seconds)</p>
  <p>The estimate stops at the length of the active window. A double-activity day doubles the event count while keeping clip duration and bitrate fixed. It is a stress test, not a forecast. The full-window line shows what continuous recording would cost during the same schedule.</p>
  <h2>Count saved time once</h2><p>If an event at 09:00:00 saves a minute and a second one at 09:00:30 extends it by another 30 seconds, the timeline contains 90 seconds. Summing two isolated clips gives 120 seconds. In a busy area, look for merged segments and use the timeline’s actual total in <a href="/">the main planner</a>.</p>
  <p>For a camera with continuous low-rate video and separate high-rate events, add two groups with the same camera count. If the high-rate stream replaces the low-rate stream during events, subtract those hours from the low-rate row to avoid double counting.</p>`
 },
 bitrate:{
  title:'Camera Bitrate Calculator From Clip Size and Duration',
  heading:'Clip bitrate calculator',
  lead:'Estimate the average Mbps your camera writes from the size and length of one original recording.',
  form:'Recording sample',hint:'Use a native recording at normal speed. Enter the file’s byte count divided by 1,000,000 for decimal MB.',
  note:'Count only streams missing from the file. An audio track inside the sample already contributes to its size.',
  article:`<h2>Measure what actually gets saved</h2><p>Download or inspect an original clip in the recorder. A phone export may reduce resolution or recompress the video. Check that the file has the same stream and duration as the original before using its size.</p>
  <p class="formula">Average Mbps = decimal MB × 8 ÷ elapsed seconds</p>
  <p>A 300 MB file over ten minutes averages 4 Mbps. An additional saved substream at 512 kbps brings the total to 4.512 Mbps, or 48.7296 GB in 24 hours. If your file manager shows 300 MiB instead, enter 314.5728 MB.</p>
  <h2>Day and night need different samples</h2><p>Take equal-length clips during a busy period and a quiet period. If one averages 6 Mbps for eight hours and the other averages 3 Mbps for sixteen, the weighted daily average is 4 Mbps. You can also add the two periods as separate groups in the <a href="/">NVR calculator</a>.</p>
  <p>If a clip has variable frame timing, use the playback duration. On time-lapse or speed-adjusted exports the playback duration may differ from the time recorded. In that case use the actual elapsed capture time. Nothing here needs access to the file itself.</p>`
 }
};
export const pages={
 '/four-cameras':{
 title:'How Long Does 2 TB Last With Four Security Cameras?',
 lead:'At 4 Mbps each, four continuously recording cameras fill 2 TB in about 11.6 days. Reserving 10% brings that down to 10.4 days.',
 body:`<h2>One disk, four very different answers</h2><p>These estimates use four cameras and the total saved rate per camera. Each row opens a working plan with a 2 TB drive, 10% reserve and seven-day goal.</p>
 <table><thead><tr><th>Each</th><th>Daily total</th><th>History</th></tr></thead><tbody>${[2,4,6,8].map(r=>`<tr><td><a href="${planLink(r,4,2,7)}">${r} Mbps ↗</a></td><td>${(43.2*r).toFixed(1)} GB</td><td>${(1800/(43.2*r)).toFixed(1)} days</td></tr>`).join('')}</tbody></table>
 <h2>Will 2 TB keep a full week?</h2><p>With 1,800 GB to spend, the daily budget is 257.14 GB. Divide that by four cameras and 10.8 GB per continuous Mbps. Each camera can average about 5.95 Mbps, including the streams the recorder saves alongside the main image.</p>
 <p>Four 6 Mbps streams need 1,814.4 GB over a week. That is just beyond the plan. Rounding 6.94 days up to seven hides the shortfall. The calculator checks the unrounded values.</p>
 <h2>If two channels record only events</h2><p>Keep two 4 Mbps cameras on continuously and let the other two save three hours each per day. This writes 97.2 GB a day and delivers about 18.5 days, provided the event activity holds. <a href="${encodePlan('plan',{capacityTB:2,reservePct:10,goalDays:14,groups:[{count:2,mbps:4,hours:24},{count:2,mbps:4,hours:3}]})}">Open that mixed plan →</a></p>`},
 '/missing-days':{
 title:'Why Is My NVR Keeping Fewer Days Than Expected?',
 lead:'A short timeline can point to a full disk, a deletion rule or a gap in recording. The pattern across channels helps tell them apart.',
 body:`<h2>1. Compare the start of each timeline</h2><p>Look at two continuous channels on the recorder itself. A shared oldest date that advances each day is consistent with a rolling disk. One channel starting late while the rest go back further points toward a schedule, a recently added camera or a gap. With event-only recording, a quiet morning can look like missing footage.</p>
 <h2>2. Match the storage pool</h2><p>Check which disk or quota the selected channel uses. If a 4 TB disk is shared equally between two independent recording pools, a channel limited to one pool cannot use all 4 TB. Also check for a retention cap and space allocated to protected clips.</p>
 <h2>3. Work backward from the gap</h2><p>Suppose 3,600 GB of recording space lasts 12 days. The system writes about 300 GB per day, equivalent to 27.78 Mbps around the clock. Four expected 6 Mbps streams would use only 259.2 GB a day. The unexplained difference is roughly 3.78 Mbps.</p>
 <p>Check saved low-resolution streams, secondary lenses, additional channels and sound. A live preview does not necessarily mean that preview is saved. Look for it in recording settings or in a native export.</p>
 <h2>4. Repeat the measurement</h2><p>Compare a busy weekday with a quieter day. A full disk’s free-space indicator may stay fixed during overwrite. Use the recording log or sample file sizes instead. <a href="/clip-bitrate">Convert a sample to Mbps</a> or <a href="/nvr-upgrade">project history from an existing disk</a>.</p>`},
};
copy.budget={
 title:'CCTV Bitrate Budget Calculator for 30 Days or Any Target',
 heading:'Camera bitrate budget',
 lead:'Find the average bitrate per camera that fits the disk you have. Reserve room for existing channels, audio and substreams first.',
 form:'Divide a fixed disk',hint:'For identical cameras, set other cameras to 0 GB/day. For mixed systems, enter the daily volume of the cameras you want to leave unchanged.',
 note:'Extra tracks use the same hours as the main stream. If they run on a different schedule, include them under other cameras instead. Enter the total saved bitrate of extra tracks only once.',
 article:`<h2>Convert a disk into a bitrate budget</h2><p>With 10% reserved, an 8 TB recording pool offers 7,200 GB for footage. Spread that over 30 days and you can spend 240 GB per day. Every 1 Mbps of continuous video costs 10.8 GB per day, leaving a combined budget of about 22.22 Mbps.</p>
 <table><thead><tr><th>Pool</th><th>GB/day</th><th>Mbps each, 8 cams</th></tr></thead><tbody>${[4,6,8,12,16].map(t=>`<tr><td>${t} TB</td><td>${t*30}</td><td>${(Math.floor(t*30/86.4*100)/100).toFixed(2)}</td></tr>`).join('')}</tbody></table>
 <p>Rates are rounded down for eight identical continuous streams. These are budget ceilings under the example assumptions. They say nothing about how much image detail a particular camera can preserve.</p>
 <h2>Allocate space to the busiest views first</h2><p>Two entrances at 5 Mbps consume 108 GB a day. On the 8 TB plan that leaves 132 GB for six cameras, or about 2.04 Mbps each. A 2 Mbps average on each of those six uses 237.6 GB across the system and clears the target with little margin.</p>
 <p>If all streams run 20% higher for seven days, those seven days add 332.64 GB. The original 30-day estimate of 7,128 GB becomes 7,460.64 GB. That exceeds the 7,200 GB budget. <a href="${encodePlan('plan',{...examples.plan,capacityTB:8,groups:[{count:2,mbps:5,hours:24},{count:6,mbps:2,hours:24}]})}">Adjust the eight-camera example →</a></p>`}

