'use client'

import Link from 'next/link'
import type {ReactNode} from 'react'

type Props = {
  href: string
  className?: string
  children: ReactNode
}

// The studio renders complete documents with deferred scripts in its HTML.
// A client-side transition alone would leave navigation, motion and forms inert.
// Keep native link behavior for modified clicks and browsers without JavaScript.
export function StudioLink({href, className, children}: Props) {
  return (
    <Link href={href} className={className} prefetch={false}
      onNavigate={event => {
        event.preventDefault()
        window.location.assign(href)
      }}>
      {children}
    </Link>
  )
}
