import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

import { motion } from "./motion-tokens";

let configured = false;
export function registerMotion() {
  if (configured) return;
  gsap.registerPlugin(CustomEase, ScrollTrigger, SplitText, useGSAP);
  CustomEase.create(motion.ease.expo, "0.16,1,0.3,1");
  CustomEase.create(motion.ease.soft, "0.45,0,0.15,1");
  configured = true;
}

export { motion, gsap, ScrollTrigger, SplitText, useGSAP };
