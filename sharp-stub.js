// Sharp is native and unavailable in the Cloudflare Workers runtime.
function sharp() {
  throw new Error('sharp is not available on Cloudflare Workers')
}

sharp.default = sharp

export default sharp
export { sharp }
