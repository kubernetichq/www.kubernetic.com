import 'balloon-css';
import { Geist } from 'next/font/google';
import React from 'react';
import '../styles/index.css';
import '../styles/semantic.css';
import '../styles/prism-tomorrow.css'

// next/font self-hosts Geist, preloads it from every page's <head> and adds a fallback
// face sized to Geist's metrics, so text doesn't shift when the webfont replaces it.
const geist = Geist({ subsets: ['latin'] })

type MyAppProps = { Component: any, pageProps: any }

function MyApp({ Component, pageProps }: MyAppProps) {
  return <>
    {/* On :root rather than a wrapper's className, so portals (modals, menus) get it too. */}
    <style>{`:root { --font-geist: ${geist.style.fontFamily}; }`}</style>
    <Component {...pageProps} />
  </>
}

export default MyApp
