export type PwaPlatform =
  | 'ios-safari'
  | 'ios-other'
  | 'macos-safari'
  | 'chromium-android'
  | 'chromium-desktop'
  | 'samsung-android'
  | 'firefox'
  | 'unsupported';

const IOS_THIRD_PARTY = ['crios', 'fxios', 'edgios', 'opios', 'duckduckgo', 'ucbrowser'];

function isChromium(ua: string): boolean {
  return ua.includes('chrome') || ua.includes('chromium') || ua.includes('edg/') || ua.includes('opr/');
}

export function detectPwaPlatform(userAgent: string, maxTouchPoints = 0): PwaPlatform {
  const ua = userAgent.toLowerCase();
  const isIosDevice = /iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && maxTouchPoints > 1);
  if (isIosDevice) {
    const thirdParty = IOS_THIRD_PARTY.some((token) => ua.includes(token));
    return !thirdParty && ua.includes('safari') ? 'ios-safari' : 'ios-other';
  }
  if (ua.includes('android')) {
    if (ua.includes('samsungbrowser')) return 'samsung-android';
    if (ua.includes('firefox')) return 'firefox';
    if (isChromium(ua) || ua.includes('edga')) return 'chromium-android';
    return 'unsupported';
  }
  if (ua.includes('firefox')) return 'firefox';
  if (ua.includes('safari') && ua.includes('macintosh') && !isChromium(ua)) return 'macos-safari';
  if (isChromium(ua)) return 'chromium-desktop';
  return 'unsupported';
}

export function currentPlatform(): PwaPlatform {
  return detectPwaPlatform(window.navigator.userAgent || '', window.navigator.maxTouchPoints || 0);
}

export function detectIsStandalone(): boolean {
  const standalone = window.matchMedia?.('(display-mode: standalone)')?.matches;
  const overlay = window.matchMedia?.('(display-mode: window-controls-overlay)')?.matches;
  const iosStandalone = Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  return Boolean(standalone || overlay || iosStandalone);
}

export function isManualInstallPlatform(platform: PwaPlatform): boolean {
  return platform === 'ios-safari' || platform === 'ios-other' || platform === 'macos-safari';
}

export function isPwaInstallSupported(platform: PwaPlatform, canNativeInstall: boolean, isStandalone: boolean): boolean {
  if (isStandalone) return false;
  return canNativeInstall || isManualInstallPlatform(platform);
}
