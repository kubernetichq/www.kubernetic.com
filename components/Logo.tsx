import Link from "next/link"

/**
 * The lockup from the brand guidelines (K-245): the mark in one ink, white on
 * the dark site, and the name in Geist Semibold.
 */
export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 text-ink font-semibold text-lg tracking-tight hover:text-ink">
      <img src="/brand/kubernetic-mark-white.svg" alt="" width={28} height={28} className="h-7 w-7" />
      Kubernetic
    </Link>
  )
}
