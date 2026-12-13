// Limit raw bytes before decoding or authenticating the webhook.
export const MAX_BODY_BYTES = 200000;
export async function readWebhookBody(req: Request): Promise<Uint8Array | null> {
 const declared = req.headers.get("content-length");
 if (declared !== null && Number(declared) > MAX_BODY_BYTES) return null;
 const reader = req.body?.getReader();
 if (!reader) return new Uint8Array();
 const buffer = new Uint8Array(MAX_BODY_BYTES);
 let size = 0;
 try {
  while (true) {
   const {done,value} = await reader.read();
   if (done) return buffer.subarray(0,size);
   if (value.byteLength > MAX_BODY_BYTES-size) {
    void reader.cancel().catch(()=>{});
    return null;
   }
   buffer.set(value,size);
   size += value.byteLength;
  }
 } finally { reader.releaseLock(); }
}
type RecordValue = Record<string, unknown>;
function isRecord(value: unknown): value is RecordValue {
 return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function extractMessages(payload: unknown): RecordValue[] | null {
 if (!isRecord(payload) || !Array.isArray(payload.entry)) return null;
 const messages: RecordValue[] = [];
 for (const entry of payload.entry) {
  if (!isRecord(entry) || !Array.isArray(entry.changes)) return null;
  for (const change of entry.changes) {
   if (!isRecord(change) || !isRecord(change.value)) return null;
   const items = change.value.messages;
   if (items === undefined) continue;
   if (!Array.isArray(items)) return null;
   for (const item of items) {
    if (!isRecord(item)) return null;
    if (messages.length < 10) messages.push(item);
   }
  }
 }
 return messages;
}
