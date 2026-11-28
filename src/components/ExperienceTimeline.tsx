"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import srmLogoImg from "../../public/srm-ap-logo.png";
import {
  JOURNEY_MILESTONES,
  type JourneyMilestone,
} from "@/data/profile";
import { bindScopedPointerMask, SVG_FEATHER_MASK } from "@/lib/pointerField";

const WAVE_PATH =
  "M 40 72 C 70 72, 85 54, 120 54 C 192 54, 238 88, 310 88 C 382 88, 428 52, 500 52 C 572 52, 618 88, 690 88 C 762 88, 808 54, 880 54 C 916 54, 935 70, 958 70";

/** Every resting point on the wave (alternating crest / trough). */
const WAVE_POINTS: readonly { xPct: number; yPct: number; above: boolean }[] = [
  { xPct: 12, yPct: 38.57, above: true },
  { xPct: 31, yPct: 62.86, above: false },
  { xPct: 50, yPct: 37.14, above: true },
  { xPct: 69, yPct: 62.86, above: false },
  { xPct: 88, yPct: 38.57, above: true },
];

/** Which wave points to use for each milestone count, so nodes stay balanced. */
const LAYOUTS: Record<number, readonly number[]> = {
  1: [2],
  2: [1, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
};

const NODE_POSITIONS = (LAYOUTS[JOURNEY_MILESTONES.length] ?? LAYOUTS[5]).map((i) => WAVE_POINTS[i]);

function MilestoneEmblem({
  emblem,
  active,
}: {
  emblem: JourneyMilestone["emblem"];
  active: boolean;
}) {
  switch (emblem) {
    case "university":
      return (
        <Image
          src={srmLogoImg}
          alt=""
          aria-hidden="true"
          sizes="48px"
          draggable={false}
          className="h-full w-full select-none object-contain brightness-[1.22] contrast-[1.06] saturate-[1.15]"
        />
      );
    case "wipro":
      return (
        <svg
          viewBox="0 0 24 24"
          fill={active ? "#ffffff" : "#e4e4e7"}
          className="h-10 w-10 transition-colors duration-200"
          role="img"
          aria-label="Wipro"
        >
          <path d="M15.5415 12.0352c0-.8754-.69-1.5851-1.541-1.5851-.8513 0-1.5415.7097-1.5415 1.585 0 .8757.6902 1.5854 1.5416 1.5854.851 0 1.541-.7097 1.541-1.5853zm-1.541.837c-.4373 0-.7927-.3755-.7927-.837 0-.4611.3554-.8366.7928-.8366.437 0 .7923.3755.7923.8366 0 .4615-.3554.837-.7923.837zm-9.5842-2.2084l-.9272 2.8733c-.0148.046-.0665.0835-.1152.0835h-.084c-.0484 0-.1064-.0352-.1287-.078l-.95-1.8242-.9496 1.8243c-.0225.0427-.0803.0779-.1289.0779h-.0842c-.0483 0-.1002-.0374-.115-.0835L.006 10.6638c-.0222-.0693.019-.126.0915-.126h.5677c.0483 0 .1002.0379.115.084l.4688 1.452.8047-1.5458c.0223-.0428.0804-.0779.1289-.0779H2.24c.0485 0 .1063.0351.1289.0779l.805 1.5458.4685-1.452c.0148-.0461.0667-.084.1152-.084h.5672c.0727 0 .1138.0567.0915.126zm1.368 2.7367a.1323.1323 0 01-.1321.1322h-.5726a.1321.1321 0 01-.132-.1322v-2.7304c0-.0729.059-.1322.132-.1322h.5726a.1323.1323 0 01.1322.1322v2.7304zm.7409-2.7305v4.3155c0 .0733.059.1322.1321.1322h.5725a.1318.1318 0 00.132-.1322v-1.497c.2426.085.5106.132.7927.132.8024 0 1.4531-.7097 1.4531-1.5853 0-.8754-.6507-1.5851-1.4531-1.5851-.394 0-.751.171-1.0127.4487l-.0002-.0004-.1018-.2777c-.0167-.0453-.07-.0829-.1183-.0829h-.2642a.1321.1321 0 00-.1321.1322zm.8365.9c.1376-.2239.3713-.3714.6373-.3714.4235 0 .7667.3746.7667.8366 0 .4622-.3432.837-.7667.837-.2396 0-.4599-.063-.6373-.1694V11.57zm3.5755 1.9627h-.5723a.1321.1321 0 01-.1321-.1321V10.67c0-.0729.059-.1322.1321-.1322h.2642c.0483 0 .1016.0376.1183.0829l.1018.2777s.3195-.4483.87-.4483c.5507 0 .6172.1897.5712.2947-.0463.1047-.1714.3878-.197.4454-.0254.058-.0903.099-.1772.0657-.087-.0335-.5128-.1723-.8469.2329v1.9118a.1323.1323 0 01-.1321.1321zm4.6893-10.3422a.704.704 0 01.8628-.4977.7043.7043 0 11-.3647 1.3607.7046.7046 0 01-.498-.863zm1.8466 2.7892a.5286.5286 0 01.1935.722.528.528 0 01-.7218.193.5281.5281 0 01-.1935-.7215.5281.5281 0 01.7218-.1935zm.664 10.9686a.5727.5727 0 010-.8099.5722.5722 0 01.8096 0 .5727.5727 0 010 .81.573.573 0 01-.8095 0zm-2.4577-7.377a.2423.2423 0 01-.4196-.2423.2422.2422 0 11.4196.2422zm-.4196 5.1001a.2423.2423 0 01.4196-.2422.2425.2425 0 01-.0888.331.2426.2426 0 01-.3308-.0888zm3.7296-2.6713a.517.517 0 11-.5169-.5169.517.517 0 01.517.5169zM17.816 3.8893a.7485.7485 0 111.2962.749.7485.7485 0 01-1.2962-.749zm-5.43 10.5742a.154.154 0 11.2666.154.154.154 0 01-.2666-.154zm2.8037-8.7912a.4842.4842 0 11.9354.2502.4843.4843 0 01-.593.3428.4844.4844 0 01-.3424-.593zM13.993 7.8486a.308.308 0 110-.6162.308.308 0 110 .6162zm0 1.0129a.1982.1982 0 11.0002.3962.1982.1982 0 01-.0002-.3962zm0-2.84a.4404.4404 0 110-.881.4404.4404 0 010 .881zm-1.6072 3.5154a.154.154 0 11.2102.0564.1537.1537 0 01-.2102-.0564zm1.6072 5.602a.1982.1982 0 11-.0001-.3963.1982.1982 0 010 .3964zm0 1.0127a.3081.3081 0 010 .6165.3081.3081 0 110-.6165zm3.4944-2.1381a.4399.4399 0 01.6014-.161.44.44 0 01.161.6013.4402.4402 0 01-.7624-.4403zm-3.4944 3.9655a.4404.4404 0 11-.0002.8808.4404.4404 0 01.0002-.8808zm9.5772-8.5426c.1383.5164-.168 1.0476-.6848 1.186-.5165.1383-1.0478-.1684-1.1861-.6849-.1386-.5164.1682-1.0475.6847-1.186.5165-.1384 1.0476.168 1.1862.6849zm-6.694 6.0018a.3963.3963 0 01.5602-.5607.396.396 0 010 .5602.3958.3958 0 01-.5602.0005zm.9736-4.4694a.484.484 0 01.3424-.5928.4841.4841 0 11.2507.9353.484.484 0 01-.593-.3425zm1.4076-2.7157a.6165.6165 0 01.6166 1.0676.6165.6165 0 01-.6166-1.0676zm-.3108-.3913a.5722.5722 0 01-.8095 0 .5725.5725 0 010-.8097.5722.5722 0 01.8095 0 .5725.5725 0 010 .8097zm-1.0968 5.1692a.4842.4842 0 01.9355.2509.4842.4842 0 11-.9355-.251zm-3.0186-5.4263a.3303.3303 0 01.4041-.2336.3303.3303 0 01-.1706.6381.3303.3303 0 01-.2335-.4045zm6.4676-.835c.4213-.2434.96-.0992 1.2031.3218a.8806.8806 0 11-1.5254.8808c-.2429-.421-.0987-.9596.3223-1.2027zm-3.049 2.777a.4401.4401 0 11-.7624.4402.4401.4401 0 11.7624-.4402zm1.3227.9608a.6606.6606 0 01.4667-.8089.6605.6605 0 01.342 1.2758.6605.6605 0 01-.8087-.467zm0 2.9854a.6603.6603 0 111.2756.3416.6602.6602 0 11-1.2756-.3416zm.8594-.7354a.7574.7574 0 11-.0002-1.5146.7574.7574 0 01.0002 1.5146zm-.6756-6.5149a.7921.7921 0 010-1.1207c.3095-.3095.8115-.31 1.1209 0a.7926.7926 0 01-1.1209 1.1207zm-3.2223 2.068a.3522.3522 0 11-.61-.3523.3522.3522 0 01.61.3522zm-.6387 5.5862a.2642.2642 0 01.3738-.0004.2646.2646 0 010 .3738.2638.2638 0 01-.3738 0 .2637.2637 0 010-.3734zm0-4.1666a.2642.2642 0 01.3738-.0004.2642.2642 0 11-.3738.0004zm.5146 3.9917a.2868.2868 0 01-.105-.391.2862.2862 0 01.3912-.1046.2863.2863 0 01-.2862.4956zm-.486 2.3203a.352.352 0 01.129-.4811.352.352 0 01.4811.1288.352.352 0 01-.1289.4811.3521.3521 0 01-.4811-.1288zm.877-5.659a.286.286 0 01-.1048.3909.2867.2867 0 01-.3911-.1049.2862.2862 0 01.4958-.286zm-.2485.9334a.3082.3082 0 11.5955-.1596.3082.3082 0 01-.5955.1596zm0 1.3668a.3083.3083 0 11.5953.1602.3083.3083 0 01-.5953-.1602zm.4008-.3467a.3366.3366 0 11.0001-.6731.3366.3366 0 01-.0001.6731zm.4832-3.7744a.3963.3963 0 11-.5602.5608.3963.3963 0 01.5602-.5608zm-7.416 11.4507a.573.573 0 01-.782.2096.5726.5726 0 01.5725-.9916.5725.5725 0 01.2096.782zM14.814 8.945a.2202.2202 0 11-.114.4253.2202.2202 0 01.114-.4254zm-2.5387 11.8366a.6164.6164 0 11-1.1908-.3189.6164.6164 0 011.1908.319zm2.5387-5.726a.2203.2203 0 01-.1138-.4255.22.22 0 11.1138.4254zm-.1604 5.8739a.6603.6603 0 01-.6604.6602.6603.6603 0 01-.6606-.6602c0-.3649.2959-.6608.6606-.6608.3647 0 .6604.296.6604.6608zm-1.4693-5.9217a.1767.1767 0 01-.1247-.2158.1766.1766 0 01.216-.1245.1761.1761 0 01-.0913.3403zm-.0712 1.3712a.2863.2863 0 11-.5526-.1478.2863.2863 0 01.5526.1478zm-2.795-2.2726a.2202.2202 0 01-.3812.2202.2195.2195 0 01.0805-.3005.2198.2198 0 01.3007.0803zm1.6704 1.8817a.2642.2642 0 11-.4578-.2638.2642.2642 0 01.4578.2638zm.0148-1.8253a.1321.1321 0 11-.1869-.1869.1328.1328 0 01.187 0 .1325.1325 0 010 .187zm-.9966.81a.242.242 0 11-.3423.342.2418.2418 0 010-.342.2417.2417 0 01.3423 0zm.0783 2.7563a.3518.3518 0 01-.4811.1289.3522.3522 0 11.4811-.1289zm9.7924.0285a.7926.7926 0 010 1.121c-.3094.3097-.8114.3093-1.121 0-.3097-.3094-.3095-.8114 0-1.121a.793.793 0 011.121 0zm-1.6198-2.0103a.6169.6169 0 01-.2255-.8423.6168.6168 0 01.842-.2255.6165.6165 0 01-.6166 1.0678zm3.2445 1.1612c-.243.4214-.7818.5656-1.203.3223-.4211-.243-.5653-.7816-.3224-1.2026.2437-.4211.782-.5655 1.203-.3224.4213.2433.5657.7816.3224 1.2027zm-7.2666-.2796a.33.33 0 11-.1706-.638.3301.3301 0 01.1706.638zM24 12c0 .584-.4735 1.058-1.058 1.058-.5843 0-1.0578-.474-1.0578-1.058 0-.5842.4735-1.0579 1.0579-1.0579S24 11.4159 24 12.0001zm-.4297 2.564c-.1386.5164-.6697.8233-1.1862.685-.5165-.1387-.8233-.6698-.6847-1.1862.1383-.5169.6696-.8234 1.1861-.685.5169.1386.8231.6697.6848 1.1861zm-6.583 5.881a.7044.7044 0 11-1.3608.3643.7042.7042 0 01.4981-.8625.7043.7043 0 01.8628.4981zm2.1248-1.0825a.748.748 0 01-.274 1.0221.7482.7482 0 01-1.0222-.2738.748.748 0 01.2738-1.0224.7484.7484 0 011.0224.274zm-3.9225-1.0344a.4843.4843 0 11.9355-.2507.4843.4843 0 01-.9355.2507zm2.2835-.3077a.5284.5284 0 11-.5284-.9153.5284.5284 0 01.5284.9153zm-4.761.2798a.3963.3963 0 01-.7655-.205.396.396 0 01.4853-.2803.3964.3964 0 01.2802.4853zm-.8958-8.2762a.132.132 0 11.1868-.1869.132.132 0 01-.1868.1869zm.0754-1.651a.2643.2643 0 01-.2643-.4576.2642.2642 0 01.2643.4576zm-.8072-4.8355a.6164.6164 0 111.1905-.3188.6164.6164 0 01-1.1905.3188zm-.847 6.0555a.22.22 0 11-.2201.3812.2195.2195 0 01-.0806-.3004.22.22 0 01.3006-.0808zm.7691-.908a.2423.2423 0 01-.3423.3426.2423.2423 0 01.3423-.3426zm-.5319-2.0617a.3524.3524 0 01.6102-.352.3522.3522 0 01-.6102.352zm2.8578-3.5523c0-.3648.2959-.6608.6606-.6608.3647 0 .6604.296.6604.6608a.6606.6606 0 01-.6604.6607.6608.6608 0 01-.6606-.6607zm-.1483 5.9215a.1761.1761 0 11.091.3404.1761.1761 0 01-.091-.3404zm-.9575-3.5729a.3964.3964 0 01.2053.7657.3962.3962 0 01-.4854-.2802.3966.3966 0 01.28-.4855zm.5358 1.9992a.2863.2863 0 11.148.553.2863.2863 0 01-.148-.553zM9.0292 4.5596a.5724.5724 0 01.2094-.7818.5725.5725 0 01.5724.9914.572.572 0 01-.7818-.2096zm-.37 10.5048a.2643.2643 0 11-.458.264.2643.2643 0 01.458-.264zM4.9193 9.4585a.462.462 0 01.566-.3267.462.462 0 01.327.5658.4621.4621 0 01-.5661.3271.4624.4624 0 01-.327-.5662zm.9001-2.1691a.4843.4843 0 11.1772.6616.4845.4845 0 01-.1772-.6616zm2.2292 10.6412a.528.528 0 010 .7472.5286.5286 0 01-.7473 0 .5285.5285 0 010-.7472.5282.5282 0 01.7473 0zM6.676 16.2091a.4842.4842 0 11-.8386.4845.4842.4842 0 01.8386-.4845zm.6255-10.1393a.5285.5285 0 010-.7472.5286.5286 0 01.7473 0 .528.528 0 010 .7472.5282.5282 0 01-.7473 0zM9.6679 7.689a.3086.3086 0 01-.436 0 .3085.3085 0 010-.4362.3086.3086 0 01.436 0 .3085.3085 0 010 .4362zm0 8.6225a.3082.3082 0 11-.4359.4359.3082.3082 0 01.4359-.436zM8.2015 8.6719a.2642.2642 0 11.4574.2642.2642.2642 0 01-.4574-.2642z" />
        </svg>
      );
    case "github":
      return (
        <svg
          viewBox="0 0 24 24"
          fill={active ? "#ffffff" : "#e4e4e7"}
          className="h-9 w-9 transition-colors duration-200"
          aria-hidden="true"
        >
          <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.53.1.72-.23.72-.51 0-.25-.01-1.08-.01-1.96-2.64.49-3.32-.64-3.53-1.23-.12-.3-.63-1.23-1.08-1.48-.37-.2-.89-.69-.01-.7.82-.01 1.41.76 1.61 1.07.94 1.58 2.44 1.14 3.04.86.09-.68.37-1.14.67-1.4-2.33-.26-4.77-1.16-4.77-5.18 0-1.14.41-2.08 1.08-2.81-.11-.26-.47-1.33.1-2.77 0 0 .88-.28 2.89 1.07a9.9 9.9 0 0 1 2.63-.35c.89 0 1.79.12 2.63.35 2.01-1.36 2.89-1.07 2.89-1.07.57 1.44.21 2.51.1 2.77.67.73 1.08 1.66 1.08 2.81 0 4.03-2.45 4.92-4.79 5.18.38.33.71.96.71 1.94 0 1.4-.01 2.53-.01 2.88 0 .28.19.62.73.51A10.51 10.51 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z" />
        </svg>
      );
  }
}

const BASE_TIMELINE_MASK_DIAMETER = 240;
const EXTRA_TIMELINE_MASK_DIAMETER = 55;

/**
 * Monochrome horizontal wavy Experience timeline for desktop with a pointer-tracked
 * SVG mask lens reveal, collapsing cleanly to an interactive vertical rail on small viewports.
 */
export function ExperienceTimeline() {
  // Default focus on the latest milestone
  const [activeIndex, setActiveIndex] = useState(JOURNEY_MILESTONES.length - 1);
  const timelineRef = useRef<HTMLDivElement>(null);
  const maskLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeline = timelineRef.current;
    const maskLayer = maskLayerRef.current;
    if (!timeline || !maskLayer) return;

    return bindScopedPointerMask(
      timeline,
      maskLayer,
      BASE_TIMELINE_MASK_DIAMETER,
      EXTRA_TIMELINE_MASK_DIAMETER,
      (lx, _ly, width) => {
        const pct = (lx / width) * 100;
        let nearestIdx = 0;
        let minDist = Infinity;
        for (let i = 0; i < NODE_POSITIONS.length; i += 1) {
          const d = Math.abs(pct - NODE_POSITIONS[i].xPct);
          if (d < minDist) {
            minDist = d;
            nearestIdx = i;
          }
        }
        setActiveIndex((prev) => (prev === nearestIdx ? prev : nearestIdx));
      },
    );
  }, []);

  const active = JOURNEY_MILESTONES[activeIndex];
  const progressClipRight = 100 - NODE_POSITIONS[activeIndex].xPct;

  return (
    <section
      id="experience"
      aria-labelledby="experience-section-heading"
      className="animate-bio-secondary relative w-full"
    >
      {/* Smooth vertical dissolve from hero Silk ASCII backdrop into pure solid #05060A */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-16 w-full bg-[linear-gradient(180deg,transparent_0%,#0a0509_100%)] sm:h-20"
      />

      <div className="w-full bg-[#0a0509] px-6 sm:px-12 md:px-20 lg:px-28 xl:px-36 2xl:px-44">
        <div className="w-full pt-6 pb-20 sm:pt-8 sm:pb-24 lg:pb-28">
          <h2
            id="experience-section-heading"
            className="text-[26px] font-semibold tracking-[-0.02em] text-zinc-50 sm:text-[30px]"
          >
            Journey
          </h2>

      {/* Desktop monochrome wavy horizontal timeline */}
      <div
        ref={timelineRef}
        className="relative mt-8 hidden h-[320px] w-full select-none md:block"
      >
        {/* Muted neutral spline rail */}
        <svg
          viewBox="0 0 1000 140"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d={WAVE_PATH}
            fill="none"
            stroke="rgba(249, 168, 212, 0.2)"
            strokeWidth="1.75"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Crisp monochrome highlight progression up to active node */}
        <svg
          viewBox="0 0 1000 140"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            clipPath: `inset(0 ${progressClipRight}% 0 0)`,
          }}
        >
          <path
            d={WAVE_PATH}
            fill="none"
            stroke="rgba(249, 168, 212, 0.7)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* SVG mask reveal layer illuminating the wave spline and architectural axis around cursor */}
        <div
          ref={maskLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 ease-out"
          style={{
            opacity: "var(--tmo, 0)",
            maskImage: SVG_FEATHER_MASK,
            WebkitMaskImage: SVG_FEATHER_MASK,
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
            maskSize: "var(--tms, 240px) var(--tms, 240px)",
            WebkitMaskSize: "var(--tms, 240px) var(--tms, 240px)",
            maskPosition:
              "calc(var(--tmx, -999px) - (var(--tms, 240px) / 2)) calc(var(--tmy, -999px) - (var(--tms, 240px) / 2))",
            WebkitMaskPosition:
              "calc(var(--tmx, -999px) - (var(--tms, 240px) / 2)) calc(var(--tmy, -999px) - (var(--tms, 240px) / 2))",
            background:
              "radial-gradient(circle 130px at var(--tmx, -999px) var(--tmy, -999px), rgba(244, 114, 182, 0.07) 0%, transparent 72%)",
          }}
        >
          <svg
            viewBox="0 0 1000 140"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* Architectural horizon & waypoint tick marks revealed inside SVG mask */}
            <line
              x1="40"
              y1="70"
              x2="958"
              y2="70"
              stroke="rgba(249, 168, 212, 0.2)"
              strokeWidth="1"
              strokeDasharray="3 6"
              vectorEffect="non-scaling-stroke"
            />
            {NODE_POSITIONS.map((p) => {
              const x = p.xPct * 10;
              const y = (p.yPct / 100) * 140;
              return (
                <line
                  key={p.xPct}
                  x1={x}
                  y1={y - 11}
                  x2={x}
                  y2={y + 11}
                  stroke="rgba(249, 168, 212, 0.32)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
            <path
              d={WAVE_PATH}
              fill="none"
              stroke="rgba(252, 231, 243, 0.95)"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="absolute top-1/2 left-[95.8%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-zinc-100"
          >
            <path
              d="M4 3.5L11.5 8L4 12.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Clean non-stretched arrow tip at end of rail */}
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-[95.8%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-zinc-600"
        >
          <path
            d="M4 3.5L11.5 8L4 12.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Interactive milestone nodes */}
        {JOURNEY_MILESTONES.map((milestone, index) => {
          const pos = NODE_POSITIONS[index];
          const isCurrent = index === activeIndex;
          const isReached = index <= activeIndex;

          return (
            <div
              key={milestone.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${pos.xPct}%`, top: `${pos.yPct}%` }}
            >
              <button
                type="button"
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                aria-label={`${milestone.title} (${milestone.period})`}
                aria-pressed={isCurrent}
                className="group relative flex cursor-pointer items-center justify-center focus:outline-none"
              >
                <div
                  className={`pointer-events-none absolute left-1/2 flex w-[142px] -translate-x-1/2 flex-col items-center text-center transition-opacity duration-200 ${
                    pos.above
                      ? "bottom-[calc(100%+18px)]"
                      : "top-[calc(100%+18px)]"
                  } opacity-100`}
                >
                  <div
                    className={`flex items-center justify-center overflow-hidden transition-all duration-200 ${
                      milestone.emblem === "university"
                        ? isCurrent
                          ? "h-12 w-12 rounded-full ring-2 ring-pink-300/75"
                          : "h-12 w-12 rounded-full ring-1 ring-white/20"
                        : "h-11 w-11 p-0.5"
                    } ${pos.above ? "order-2 mt-2.5" : "order-1 mb-2.5"}`}
                  >
                    <MilestoneEmblem
                      emblem={milestone.emblem}
                      active={isCurrent || isReached}
                    />
                  </div>

                  <div className={pos.above ? "order-1" : "order-2"}>
                    <p
                      className={`text-[13.5px] font-semibold tracking-[-0.01em] transition-colors ${
                        isCurrent ? "text-zinc-50" : "text-zinc-200"
                      }`}
                    >
                      {milestone.shortLabel}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-zinc-500">
                      {milestone.period}
                    </p>
                  </div>
                </div>

                {/* Circular waypoint dot sitting cleanly on the curve */}
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border-2 bg-[#0a0509] transition-transform duration-200 ${
                    isCurrent
                      ? "scale-110 border-zinc-100"
                      : isReached
                        ? "border-zinc-400 group-hover:scale-105"
                        : "border-zinc-700 group-hover:scale-105 group-hover:border-zinc-500"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full transition-colors duration-200 ${
                      isCurrent
                        ? "bg-zinc-100"
                        : isReached
                          ? "bg-zinc-400"
                          : "bg-zinc-600"
                    }`}
                  />
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Mobile compact vertical waypoint list */}
      <div className="mt-8 space-y-2 border-l border-zinc-800/90 pl-5 md:hidden">
        {JOURNEY_MILESTONES.map((milestone, index) => {
          const isCurrent = index === activeIndex;
          return (
            <button
              key={milestone.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-pressed={isCurrent}
              className={`relative flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left transition-colors ${
                isCurrent
                  ? "bg-zinc-900/90 text-zinc-50"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-1/2 -left-[25px] h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-zinc-600 ${
                  isCurrent ? "bg-zinc-100" : "bg-[#0a0509]"
                }`}
              />
              <span className="text-[15px] font-semibold">
                {milestone.title}
              </span>
              <span className="ml-3 shrink-0 text-[12px] text-zinc-500">
                {milestone.period}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active milestone readout */}
      <div
        key={active.id}
        className="mt-10 flex min-h-[120px] flex-col justify-between gap-6 border-t border-zinc-800/70 pt-7 lg:flex-row lg:items-start lg:gap-12"
      >
        <div className="max-w-[760px] space-y-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-zinc-50 sm:text-[21px]">
              {active.title}
            </h3>
            <span className="rounded-[5px] bg-zinc-800/90 px-2.5 py-0.5 text-[13.5px] font-medium text-zinc-200">
              {active.role}
            </span>
            <span className="text-[13px] font-medium tabular-nums text-zinc-500">
              {active.period}
            </span>
          </div>

          <p className="text-[15.5px] leading-[1.74] text-zinc-300 sm:text-[16.5px]">
            {active.summary}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 lg:max-w-[300px] lg:justify-end">
          {active.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-zinc-900 px-2.5 py-1 text-[12.5px] font-medium text-zinc-400"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
        </div>
      </div>
    </section>
  );
}
