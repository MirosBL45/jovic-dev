// react/next stuff
import Image from "next/image";

// utils
import { joinClasses } from "@/utils/classNames";
import { getImagePlaceholder } from "@/utils/imagePlaceholder";

// style
import styles from "./cards.module.css";

function ImageCard({ src, alt, additionalClass }) {
  return (
    <div className={joinClasses(styles.imageContainer, additionalClass)}>
      <Image
        width="1190"
        height="688"
        sizes="(min-width: 1960px) 363px, 324px"
        src={src}
        placeholder={getImagePlaceholder(src)}
        alt={`${alt} | Miroslav Jovic Frontend Developer`}
        title={`${alt} | Miroslav Jovic Frontend Developer`}
      />
    </div>
  );
}

export default ImageCard;
