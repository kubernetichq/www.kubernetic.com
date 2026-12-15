#!/bin/sh
# Retakes the landing page's screenshots (public/images/v5) from the demo build
# installed in node_modules: the app on its fake backend, dark, 1440x900 at 2x,
# saved as 2400px WebP. Run it after bumping @kubernetichq/kubernetic-demo.
#
# Needs Google Chrome, python3 and cwebp (brew install webp).
set -eu

CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
OUT="public/images/v5"
PORT="${PORT:-8931}"
WORK=$(mktemp -d)
# Stop the server and clean up, keeping the script's own exit status (not the killed server's).
trap 'st=$?; kill $SERVER 2>/dev/null; wait $SERVER 2>/dev/null; rm -rf "$WORK"; exit $st' EXIT

# A page that mounts the demo full-window at ?path=…
cp node_modules/@kubernetichq/kubernetic-demo/dist/index.js "$WORK/demo.js"
cat > "$WORK/index.html" <<'EOF'
<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#000}#box{height:100vh}</style></head>
<body><div id="box"></div><script type="module">
import { mount } from "./demo.js";
const q = new URLSearchParams(location.search);
mount(document.getElementById("box"), { path: q.get("path"), theme: "dark" });
// ?tab=<label> clicks the tab of that label once it renders, for a tab the path alone
// doesn't open. Radix tabs switch on pointerdown, not click; the blur drops the focus ring.
const tab = q.get("tab");
if (tab) {
  const until = Date.now() + 8000;
  const iv = setInterval(() => {
    const t = [...document.querySelectorAll("[role=tab]")].find(x => x.textContent.trim() === tab);
    if (t) {
      for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"])
        t.dispatchEvent(new (type.startsWith("pointer") ? PointerEvent : MouseEvent)(type, { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
      t.blur();
    }
    if (t || Date.now() > until) clearInterval(iv);
  }, 200);
}
</script></body></html>
EOF
python3 -m http.server "$PORT" --directory "$WORK" >/dev/null 2>&1 &
SERVER=$!
sleep 1

shot() { # shot <name> <demo path> [tab label]
  enc=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=""))' "$2")
  tab=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=""))' "${3:-}")
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --no-first-run --no-default-browser-check \
    --user-data-dir="$WORK/profile" --window-size=1440,900 --force-device-scale-factor=2 \
    --virtual-time-budget=15000 --screenshot="$WORK/$1.png" "http://localhost:$PORT/?path=$enc&tab=$tab" 2>/dev/null
  cwebp -quiet -q 82 -resize 2400 0 "$WORK/$1.png" -o "$OUT/$1.webp"
  echo "$OUT/$1.webp"
}

mkdir -p "$OUT"
shot argocd /p/argocd
shot form /create/web-service
shot topology "/r/prod-eu-west-1/core/v1/namespaces/_/payments?tab=topology"
shot metrics /r/prod-eu-west-1/apps/v1/deployments/payments/payments-api Metrics
shot studio /studio/home
