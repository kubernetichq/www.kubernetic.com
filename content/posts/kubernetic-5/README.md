---
title: 'Kubernetic 5: the Kubernetes-native developer portal, open source'
excerpt: 'Rebuilt from scratch: one portal for every Kubernetes resource, on every cluster. Open source at its core, and free on your desktop.'
date: '2026-12-15'
---

Kubernetic 5 is out. It is a rewrite, not an update: what started as a desktop client for one person and their clusters is now the Kubernetes-native developer portal, for your desktop or your whole team. One portal for every Kubernetes resource, on every cluster.

It is also open source. The core is Apache 2.0, on [GitHub](https://github.com/kubernetichq/kubernetic), and the Desktop edition is free for everyone, companies included.

## What Kubernetic 5 does

**Every resource, every cluster.** Any type a cluster serves, custom resources included, listed across all your clusters and namespaces at once, with the columns `kubectl get` prints. Lists are watched, not polled, so what you see is what is there now.

**Topology.** What manages an object, and everything it manages in turn: a Deployment down to its pods, a Flux Kustomization down to what it applied, a Service to the pods it sends to, a namespace and everything in it.

![The topology of the payments namespace: its policies, certificates and their requests.](/images/v5/topology.webp)

**Pages for every team and every tool.** Dashboards of tables, charts and stats over live cluster objects. Argo CD's applications, their health and their sync, across every cluster, on one screen. Kubernetic comes with pages for the tools most platforms run, and each one is yours to change.

![The Argo CD page: application counts, health and sync status bars, and the applications across clusters.](/images/v5/argocd.webp)

**Self-service, with the right defaults.** Forms for what teams ask for, such as a new web service or a database. Each one creates the right resources with the right defaults, and shows the YAML it will apply as you fill it in.

**Built from Kubernetes resources.** The portal's own screens, list views, forms and navigation are custom resources: `Page`, `View`, `Form`, `Profile` and `Theme`. Studio, the app's visual editor, edits them in place; and because they are Kubernetes resources, you can also change them with `kubectl` or keep them in git like everything else.

![Studio editing the Overview page: widgets to add on the left, the page in the middle, its settings on the right.](/images/v5/studio.webp)

**Any metric, next to what it measures.** Any Prometheus query can be a chart in Kubernetic: on an object's own Metrics tab, on a team's page, or as the trend behind a card's number. It is written once, with placeholders for the object it sits on, so one chart serves every StatefulSet, database or volume of that type. The built-in views come with charts for what most clusters run: workloads' CPU, memory, throttling and network against their requests and limits; volumes' used space and inodes, with a capacity bar that fills as they do; Postgres databases' size, connections, cache hit ratio and replication lag. And you add your own in Studio: a StatefulSet's disk usage on its own tab, a queue's depth on your team's page, whatever your Prometheus has. Kubernetic finds the Prometheus or Thanos in your cluster, OpenShift's included, and queries it through the API server as you, so RBAC decides what you see there too; every chart shows the PromQL it sends, to copy. For what is happening right now, CPU and memory come from metrics-server, as `kubectl top` reports them, in every table and beside every workload's name.

![The payments-api Deployment's Metrics tab: CPU and memory per pod against requests and limits, CPU throttling, and network traffic over the last hour.](/images/v5/metrics.webp)

**Logs, followed live.** A container's logs stream as they are written, and pick up where they left off when you come back.

**As you, never as an admin.** Every request reaches the cluster with your own credentials, so Kubernetes RBAC alone decides what you see and do. Kubernetic holds no credentials that act for its users.

## Built to be fast

A portal over every cluster is only useful if it keeps up with them. Kubernetic 5 was built so that a screen shows what is there now, at once, whether a namespace holds ten pods or thousands.

**Watched, not polled.** Lists, objects and logs are kept current by Kubernetes watches, not by asking again on a timer. What you see changes when the cluster does, and nothing is fetched while nothing changes.

**One connection for every stream.** A browser opens only a handful of connections per host, and a busy screen can watch dozens of lists across clusters. So every watch and every followed log of a tab travels over a single WebSocket, multiplexed, each stream running as you until it is no longer needed. Changes are applied in batches, so a burst of events, such as a rollout restarting fifty pods, renders once.

**Resumable streams.** Leave a screen and its data stays cached, with how far its watches had come. Come back and it shows at once, while each watch resumes from where it stopped and replays what changed meanwhile, without listing again. Only when the cluster no longer has that history does Kubernetic list afresh. Logs work the same way: a followed log picks up after its last line.

**A delayed stop.** A watch stops a couple of seconds after the last thing showing it goes, not the instant it does. A quick back-and-forth between two screens keeps the watches it needs, instead of tearing them down and starting them again.

**Cached in your browser, for you alone.** What Kubernetic has fetched stays in your browser's cache and, being watched, never goes stale. A list already fetched in full serves any smaller view of the same objects, and an object you open from it shows before its own request returns. The server keeps no responses at all: what one person may see is never served to another.

**Metadata, when that is all a screen needs.** Kubernetic asks each API server for the same table `kubectl get` prints and, where a screen reads nothing more, for each object's metadata alone rather than the whole object: a few times fewer bytes, listed and watched. The whole object is fetched only when you look at it, opening its menu or its page.

**Secrets stay secret.** A Secret's values are read in two places only: its YAML tab, and when you edit it. Every list, table, widget and template gets its metadata alone, so the values never reach the browser by accident, and never cost the bytes.

**Virtual tables.** A table renders only the rows in view, so thousands of rows scroll as smoothly as ten. A row renders again only when its own object changes, and every age on the screen counts on from one shared clock, not a timer per row.

## Two editions, one app

**The Desktop edition** is the app on your machine, with your own kubeconfig: every context is a cluster, and nothing is installed in them. It is free. It runs on macOS, Windows (where it reads your WSL distro's kubeconfig too) and Linux. On macOS it replaces Kubernetic 4.x in place. The same binary also runs it in your browser: `kubernetic`, then open `http://127.0.0.1:8080`.

**The Portal edition** is Kubernetic installed on a cluster, the hub, and shared by your team. Everyone signs in with your identity provider and acts as themselves, under the RBAC you already have. The pages, views and forms your platform team builds are there for everyone. It is free for up to 2 clusters per hub; Premium, with a license key, goes beyond. The details are on the [pricing page](/pricing).

It is the same app either way: start on your laptop, and share it with your team when you're ready.

## Why open source

Kubernetic sits in the path between people and every cluster they run. That is code a security team should be able to read, and now it can: the whole of it, in one public repository. The core is Apache 2.0. The features that need a license key are source-available, in the same repository and the same binary, so upgrading is pasting a key, not installing something else.

Open source is also how platform teams find and try tools: on GitHub, in an afternoon, on their own clusters. Kubernetic 5 should be that easy to try.

## Coming from Kubernetic 4

Kubernetic 5 was rebuilt from scratch, and the Desktop edition is now free: there is no license to buy or renew. On macOS, the new app replaces 4.x in place. If something you relied on in 4.x is missing, tell us on [GitHub](https://github.com/kubernetichq/kubernetic) or [Discord](https://discord.gg/rwMKFKtCv4).

## Get started

- **Try it in your browser:** the [live demo](/#demo) is the real app on a fake backend with six clusters. Nothing to install.
- **On your machine:** [download the Desktop edition](/#download).
- **For your team:** the Portal edition is on [GitHub](https://github.com/kubernetichq/kubernetic). Ask on [Discord](https://discord.gg/rwMKFKtCv4) and we'll help you set it up, or [book a call](https://cal.com/dimitris-kapanidis-exiddk/kubernetic-5-demo).

And come tell us how you manage your own clusters on [Discord](https://discord.gg/rwMKFKtCv4).
