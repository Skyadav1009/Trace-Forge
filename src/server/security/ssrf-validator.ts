/**
 * SSRF Protection Validator
 * Strictly verifies target URLs to prevent server-side request forgery,
 * loopback access, private network probing, and cloud metadata access.
 */

export interface SsrfValidationResult {
  allowed: boolean;
  reason?: string;
  sanitizedUrl?: string;
}

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'metadata.google.internal',
  '169.254.169.254', // AWS/GCP/Azure link-local metadata
  'instance-data',
]);

/**
 * Checks if an IPv4 address string falls into a private or reserved range.
 */
export function isPrivateOrReservedIp(ip: string): boolean {
  const parts = ip.split('.').map((p) => parseInt(p, 10));
  if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) {
    return false;
  }

  const [a, b] = parts;

  // 127.0.0.0/8 - Loopback
  if (a === 127) return true;

  // 10.0.0.0/8 - Private
  if (a === 10) return true;

  // 172.16.0.0/12 - Private
  if (a === 172 && b >= 16 && b <= 31) return true;

  // 192.168.0.0/16 - Private
  if (a === 192 && b === 168) return true;

  // 169.254.0.0/16 - Link-local / Cloud metadata
  if (a === 169 && b === 254) return true;

  // 0.0.0.0/8 - Broadcast / Current network
  if (a === 0) return true;

  return false;
}

/**
 * Validates a target URL against SSRF rules.
 */
export function validateTargetUrl(
  rawUrl: string,
  options: { allowLocalhostInDev?: boolean } = {}
): SsrfValidationResult {
  try {
    const url = new URL(rawUrl);

    // Only allow HTTP/HTTPS
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return {
        allowed: false,
        reason: `Unsupported protocol: ${url.protocol}. Only http: and https: are permitted.`,
      };
    }

    const hostname = url.hostname.toLowerCase();

    // Check blocked hostnames
    if (BLOCKED_HOSTNAMES.has(hostname)) {
      if (options.allowLocalhostInDev && (hostname === 'localhost' || hostname === '127.0.0.1')) {
        return { allowed: true, sanitizedUrl: url.toString() };
      }
      return {
        allowed: false,
        reason: `Target hostname "${hostname}" is blocked to prevent SSRF and internal infrastructure access.`,
      };
    }

    // Check if hostname is directly an IP
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
      if (isPrivateOrReservedIp(hostname)) {
        return {
          allowed: false,
          reason: `Target IP "${hostname}" is within a private or link-local range and cannot be targeted.`,
        };
      }
    }

    // Check for hex/octal IP obfuscation tricks
    if (/^0x[0-9a-f]+$/i.test(hostname) || /^0[0-7]+$/.test(hostname)) {
      return {
        allowed: false,
        reason: 'Obfuscated numerical host representations are blocked.',
      };
    }

    return {
      allowed: true,
      sanitizedUrl: url.toString(),
    };
  } catch {
    return {
      allowed: false,
      reason: 'Malformed URL provided.',
    };
  }
}
