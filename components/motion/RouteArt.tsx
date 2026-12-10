import Image from "next/image";
import styles from "./motion.module.css";

export default function RouteArt({ route, className }: { route: "match" | "extension" | "archive" | "share"; className?: string }) {
  return (
    <figure className={className}>
      <div className={styles.routeArt}>
        <Image src={`/assets/${route}.webp`}
          sizes="(max-width: 740px) 92vw, 590px" fill alt="" data-motion-art />
      </div>
    </figure>
  );
}
