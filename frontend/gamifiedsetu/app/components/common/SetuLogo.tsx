import Image from "next/image";

const SETU_LOGO_DATA_URI =
  "data:image/webp;base64,UklGRrYBAABXRUJQVlA4IKoBAACQCgCdASpAAEAAPpE+mEiloyIhLhbZyLASCWQAt/HaWr6LkuILdt9z7emZ0BQGltcwDBcYB2J2fe0qyU8J0lBRqw/s/EwYheLIIEltX1jxmIs+GK02GqKWjFsGJAAA/vd+tvMm//2U/8E7c93iRWHfUMDdZO35X0oMMqk+NT+U3WVdb8N6d1akkorb7tRVN0SDAG6Tl+KLcZh5DwoeyK6owS/dbFp2seWv/fnLJPPtD1p9xjJjk3922+hs/nzrCOd5JBLgTKxdW/9Zg0MHlUKLqL9XF7FTiLHrAsmKjxtmjgnoPDop7H/xngcOHypUpDvD9GPBqaoh+hFwV/aTLL6K7bd7LHKkop/C7qqnY/feGk9gBxe7sEoPokg48LsqSU+eoeVM6AlItY6SI525n1t8LcXdASLCAlvFn9Q7kPMSqNQ8jgIdqY9Yze8M6yQRQTwYiIMv51xuGiOEd1oGrv5RrouS+K2RIS5VDoKB9RLNnAfN5JNG3WaStFkekmFtDcnUtar0erfj2MJOke/1uGNEdbKvajAQgX/Y7KRLQxuBzz2egUWVJhwAAAA=";

type SetuLogoProps = {
  size?: number;
  className?: string;
  priority?: boolean;
};

export default function SetuLogo({
  size = 48,
  className = "",
  priority = false,
}: SetuLogoProps) {
  return (
    <Image
      src={SETU_LOGO_DATA_URI}
      alt="SetuAI logo"
      width={size}
      height={size}
      priority={priority}
      unoptimized
      className={className}
    />
  );
}
