import test from 'node:test';
import assert from 'node:assert/strict';
import { isPrivateOrReservedIp, validateTargetUrl } from './ssrf-validator.ts';

test('SSRF Validator: detects private and loopback IPv4 ranges', () => {
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('127.255.0.1'), true);
  assert.equal(isPrivateOrReservedIp('10.0.1.5'), true);
  assert.equal(isPrivateOrReservedIp('172.16.0.1'), true);
  assert.equal(isPrivateOrReservedIp('172.31.255.254'), true);
  assert.equal(isPrivateOrReservedIp('192.168.1.1'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true); // Cloud metadata
  assert.equal(isPrivateOrReservedIp('0.0.0.0'), true);

  // Public IPs must not be classified as private
  assert.equal(isPrivateOrReservedIp('8.8.8.8'), false);
  assert.equal(isPrivateOrReservedIp('1.1.1.1'), false);
  assert.equal(isPrivateOrReservedIp('142.250.190.46'), false);
});

test('SSRF Validator: blocks internal metadata and localhost targets', () => {
  const metaRes = validateTargetUrl('http://169.254.169.254/latest/meta-data/');
  assert.equal(metaRes.allowed, false);

  const localRes = validateTargetUrl('http://localhost:8080/admin');
  assert.equal(localRes.allowed, false);

  const loopbackRes = validateTargetUrl('http://127.0.0.1:3000/metrics');
  assert.equal(loopbackRes.allowed, false);

  const privateRes = validateTargetUrl('http://10.0.0.1/secrets');
  assert.equal(privateRes.allowed, false);
});

test('SSRF Validator: allows valid external API targets', () => {
  const publicRes = validateTargetUrl('https://api.github.com/users/octocat');
  assert.equal(publicRes.allowed, true);
  assert.equal(publicRes.sanitizedUrl, 'https://api.github.com/users/octocat');

  const httpPublic = validateTargetUrl('http://httpbin.org/get?test=1');
  assert.equal(httpPublic.allowed, true);
});

test('SSRF Validator: rejects invalid protocols and malicious schemas', () => {
  assert.equal(validateTargetUrl('file:///etc/passwd').allowed, false);
  assert.equal(validateTargetUrl('ftp://example.com/test').allowed, false);
  assert.equal(validateTargetUrl('gopher://127.0.0.1:6379').allowed, false);
});
