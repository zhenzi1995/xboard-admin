import { appConfig } from '@/lib/config'

export type QuickImportClient = {
  name: string
  image: string
  schemeBuilder: (url: string) => string
}

export const quickImportClients: QuickImportClient[] = [
  {
    name: 'Clash',
    image: 'https://pub-56954302827c4850ac0f10fdb853206b.r2.dev/landscape/webp/20260410-cdfbe690.webp',
    schemeBuilder: (url) =>
      `clash://install-config?url=${encodeURIComponent(url)}&name=${encodeURIComponent(`${appConfig.appName}订阅`)}`,
  },
  {
    name: 'Shadowrocket',
    image: 'https://pub-56954302827c4850ac0f10fdb853206b.r2.dev/original/landscape/20260410-21f67e37.webp',
    schemeBuilder: (url) => `shadowrocket://add/sub://${btoa(url)}`,
  },
  {
    name: 'Stash',
    image: 'https://pub-56954302827c4850ac0f10fdb853206b.r2.dev/original/landscape/20260410-6a72b2b5.webp',
    schemeBuilder: (url) => `stash://install-config?url=${encodeURIComponent(url)}`,
  },
  {
    name: 'Quantumult X',
    image: 'https://pub-56954302827c4850ac0f10fdb853206b.r2.dev/original/landscape/20260410-26167905.webp',
    schemeBuilder: (url) => `quantumult-x:///update-resource?remote-resource=${encodeURIComponent(url)}`,
  },
  {
    name: 'Surge',
    image: 'https://pub-56954302827c4850ac0f10fdb853206b.r2.dev/original/landscape/20260410-88fbe0bc.webp',
    schemeBuilder: (url) => `surge:///install-config?url=${encodeURIComponent(url)}`,
  },
]

export function openClientImport(subscribeUrl: string, client: QuickImportClient) {
  window.location.href = client.schemeBuilder(subscribeUrl)
}
