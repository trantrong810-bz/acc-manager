// Mã 2FA (TOTP, RFC 6238): SHA1, 6 chữ số, bước 30 giây. CHỈ CLAUDE sửa file này.
import { createHmac } from 'node:crypto'
import type { TotpCode } from '../shared/types'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
export const TOTP_STEP_SECONDS = 30

/** Giải base32 (RFC 4648, chữ hoa, không '='; đã chuẩn hóa bằng validateTotpSecret). */
export function base32Decode(input: string): Buffer {
  let bits = 0
  let value = 0
  const out: number[] = []
  for (const ch of input) {
    const idx = ALPHABET.indexOf(ch)
    if (idx < 0) throw new Error('invalid base32')
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }
  return Buffer.from(out)
}

export function hotp(key: Buffer, counter: number, digits = 6): string {
  const msg = Buffer.alloc(8)
  msg.writeBigUInt64BE(BigInt(counter))
  const mac = createHmac('sha1', key).update(msg).digest()
  const offset = mac[mac.length - 1]! & 0x0f
  const bin = (mac.readUInt32BE(offset) & 0x7fffffff) % 10 ** digits
  return String(bin).padStart(digits, '0')
}

export function totp(secretBase32: string, nowMs: number): TotpCode {
  const seconds = Math.floor(nowMs / 1000)
  const counter = Math.floor(seconds / TOTP_STEP_SECONDS)
  return {
    code: hotp(base32Decode(secretBase32), counter),
    secondsLeft: TOTP_STEP_SECONDS - (seconds % TOTP_STEP_SECONDS),
  }
}
