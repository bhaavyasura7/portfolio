import Image from "next/image";
import avatarImg from "../../public/avatar.png";

interface AvatarIllustrationProps {
  className?: string;
}

const AVATAR_SIZES =
  "(max-width: 639px) 188px, (max-width: 1023px) 216px, (max-width: 1279px) 248px, 272px";

/**
 * Renders Bhaavya Sura's illustrated portrait grounded inside the 3D medallion.
 */
export function AvatarIllustration({ className = "" }: AvatarIllustrationProps) {
  return (
    <div className={`relative h-full w-full ${className}`.trim()}>
      <Image
        src={avatarImg}
        alt="Illustrated portrait of Bhaavya Sura"
        loading="eager"
        fetchPriority="high"
        sizes={AVATAR_SIZES}
        draggable={false}
        className="h-full w-full translate-y-[7%] scale-[1.08] object-contain select-none"
      />
    </div>
  );
}
