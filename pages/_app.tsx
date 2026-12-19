import 'balloon-css';
import { servedByWorker } from '@components/site';
import { Geist } from 'next/font/google';
import Router from 'next/router';
import React, { useEffect } from 'react';
import '../styles/index.css';
import '../styles/semantic.css';
import '../styles/prism-tomorrow.css'

// next/font self-hosts Geist, preloads it from every page's <head> and adds a fallback
// face sized to Geist's metrics, so text doesn't shift when the webfont replaces it.
const geist = Geist({ subsets: ['latin'] })

type MyAppProps = { Component: any, pageProps: any }

function MyApp({ Component, pageProps }: MyAppProps) {
  // Back or Forward onto a page the Worker fills (left by a client-side
  // navigation) reloads it from the server: Next would render it as built,
  // without the Worker's content. A hash change within it is left to Next.
  useEffect(() => {
    Router.beforePopState(({ url }) => {
      const { pathname } = new URL(url, window.location.href)
      if (!servedByWorker(pathname) || pathname === Router.pathname) return true
      window.location.reload()
      return false
    })
  }, [])

  return <>
    {/* On :root rather than a wrapper's className, so portals (modals, menus) get it too. */}
    <style>{`:root { --font-geist: ${geist.style.fontFamily}; }`}</style>
    <Component {...pageProps} />
  </>
}

export default MyApp
