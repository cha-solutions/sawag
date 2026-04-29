'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import Script from 'next/script'

const TIKTOK_PIXEL_ID = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID

export const TikTokPixel = () => {
  const pathname = usePathname()

  useEffect(() => {
    if (!TIKTOK_PIXEL_ID || typeof window === 'undefined') return
    if ((window as any).ttq) {
      (window as any).ttq.page()
    }
  }, [pathname])

  return (
    <Script
      id="tiktok-pixel"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
            !function (w, d, t) {
              w.TiktokAnalyticsObject = t;
              if (w[t]) return;
              var ttq = w[t] = w[t] || [];
              ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "setAnonymousId", "setUserId", "setProperties", "set"];
              ttq.set = function (e, n) {
                ttq[n] = function () {
                  ttq.push([n].concat(Array.prototype.slice.call(arguments, 0)))
                }
              };
              for (var i = 0; i < ttq.methods.length; i++) {
                ttq.set(ttq, ttq.methods[i]);
              }
              ttq.load = function (e, n) {
                var r = "https://analytics.tiktok.com/i18n/pixel/events.js";
                ttq._i = ttq._i || {}, ttq._i[e] = [], ttq._i[e]._u = r, ttq._t = ttq._t || {}, ttq._t[e] = +new Date, ttq._o = ttq._o || {}, ttq._o[e] = n || {};
                var o = d.createElement("script");
                o.type = "text/javascript", o.async = !0, o.src = r + "?sdkid=" + e + "&lib=" + ttq.methods[0];
                var i = d.body.getElementsByTagName("script")[0];
                i.parentNode.insertBefore(o, i)
              };
              if ("${TIKTOK_PIXEL_ID}") {
                ttq.load("${TIKTOK_PIXEL_ID}");
                ttq.page();
              }
            }(window, document, 'ttq');
        `,
      }}
    />
  )
}
