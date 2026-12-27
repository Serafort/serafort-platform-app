export function parseUserAgent(ua: string | undefined): { title: string; subtitle: string; os: string; browser: string; deviceType: string } {
  if (!ua) return { title: 'Unknown Device', subtitle: 'Unknown', os: 'Unknown', browser: 'Unknown', deviceType: 'Unknown' }
  
  let browser = 'Unknown Browser'
  let os = 'Unknown OS'
  let deviceType = 'Desktop'

  const lowerUa = ua.toLowerCase()

  if (lowerUa.includes('mobile') || lowerUa.includes('android') || lowerUa.includes('iphone')) {
    deviceType = 'Mobile'
  } else if (lowerUa.includes('tablet') || lowerUa.includes('ipad')) {
    deviceType = 'Tablet'
  }

  if (lowerUa.includes('windows')) os = 'Windows'
  else if (lowerUa.includes('mac') || lowerUa.includes('macos')) os = 'macOS'
  else if (lowerUa.includes('linux')) os = 'Linux'
  else if (lowerUa.includes('android')) os = 'Android'
  else if (lowerUa.includes('ios') || lowerUa.includes('iphone') || lowerUa.includes('ipad')) os = 'iOS'

  if (lowerUa.includes('chrome')) browser = 'Chrome'
  else if (lowerUa.includes('firefox')) browser = 'Firefox'
  else if (lowerUa.includes('safari') && !lowerUa.includes('chrome')) browser = 'Safari'
  else if (lowerUa.includes('edge')) browser = 'Edge'
  else if (lowerUa.includes('opera') || lowerUa.includes('opr')) browser = 'Opera'

  // Clean "Headless" strings
  let rawBrowser = ua.includes('Chrome Headless') ? 'Chrome' : browser

  return {
    title: `${rawBrowser} on ${os}`,
    subtitle: deviceType,
    os,
    browser: rawBrowser,
    deviceType
  }
}
