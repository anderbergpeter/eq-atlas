// Windows refuses to overwrite a file while another program looks at it (git, a virus scanner): wait a little and try again.
import fs from 'node:fs';
export function writeSafe(file, data) { for (let k = 0; ; k++) try { return fs.writeFileSync(file, data); } catch (e) { if (k > 40 || !['UNKNOWN', 'EBUSY', 'EPERM', 'EACCES'].includes(e.code)) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250); } }
