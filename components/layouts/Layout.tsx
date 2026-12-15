import React, { useEffect } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import TwitterConvTrkr from "react-twitter-conversion-tracker";

const defaultDescription = "Kubernetic is the Kubernetes-native developer portal, for your desktop or your whole team: one portal for every Kubernetes resource, on every cluster. Open source at its core, and free on your desktop."

const SITE_TITLE = "Kubernetic - The Kubernetes-native developer portal"
const OG_IMAGE = "https://www.kubernetic.com/images/og-image.jpg"

type LayoutProps = { children: any, title: string, description?: string, noindex?: boolean }
export default function Layout({ children, title, description = defaultDescription, noindex }: LayoutProps) {
  const router = useRouter()
  const canonicalUrl = `https://www.kubernetic.com${router.asPath.split('?')[0]}`

  useEffect(() => {
    TwitterConvTrkr.init("o8t6q");
    TwitterConvTrkr.pageView();
  }, [])

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title.startsWith("Kubernetic") ? title : `Kubernetic - ${title}`}</title>

        <meta httpEquiv="X-UA-Compatible" content="IE=edge,chrome=1" />
        <meta httpEquiv="Content-Language" content="en" />
        <meta name="google-site-verification" content="" />

        {noindex && <meta name="robots" content="noindex" />}
        <link rel="canonical" href={canonicalUrl} />
        {/* The mark, following the browser's theme (K-245); the .ico for what can't read SVG. */}
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />

        <meta name="apple-mobile-web-app-title" content="Kubernetic" />
        <meta name="application-name" content="Kubernetic" />
        <meta name="theme-color" content="#0d0d0d" />

        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />

        <meta name="HandheldFriendly" content="True" />
        <meta name="MobileOptimized" content="320" />
        <meta name="description" content={description} />
        <meta name="keywords" content="" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://www.kubernetic.com/" />
        <meta name="twitter:title" content={SITE_TITLE} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={OG_IMAGE} />
        <meta name="twitter:site" content="@harburio" />
        <meta name="twitter:creator" content="@harburio" />

        <meta property="og:type" content="website" />
        <meta property="og:title" content={SITE_TITLE} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content="https://www.kubernetic.com" />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />

        <meta property="fb:admins" content="" />
      </Head>
      <div>
        {children}
      </div>
    </>
  )
}
