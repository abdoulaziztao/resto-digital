/** « localhost » (ou une adresse du réseau local) n'est joignable que depuis cet ordinateur. */
export function isLocalAddress(url: string): boolean {
  try {
    const { hostname } = new URL(url)
    return (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.endsWith('.local') ||
      /^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(hostname)
    )
  } catch {
    return false
  }
}
