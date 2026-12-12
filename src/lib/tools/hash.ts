// The QuickChat message hash, exactly as the Java tab's createMessageHash does it:
// first two characters of the ID : message number : first word + last word with
// everything except letters and digits removed, all upper case.

export interface HashResult {
  hash: string;
  steps: string[];
}

export function createMessageHash(messageID: string, messageNumber: number, message: string): string {
  const words = message.trim().split(/\s+/);
  const first = words[0].replace(/[^A-Za-z0-9]/g, '');
  const last = words[words.length - 1].replace(/[^A-Za-z0-9]/g, '');
  return `${messageID.substring(0, 2)}:${messageNumber}:${first}${last}`.toUpperCase();
}

export function explainHash(messageID: string, messageNumber: number, message: string): HashResult {
  if (messageID.length < 2) throw new Error('The message ID needs at least two characters.');
  if (!message.trim()) throw new Error('The message text cannot be empty.');
  const words = message.trim().split(/\s+/);
  const first = words[0].replace(/[^A-Za-z0-9]/g, '');
  const last = words[words.length - 1].replace(/[^A-Za-z0-9]/g, '');
  const hash = createMessageHash(messageID, messageNumber, message);
  return {
    hash,
    steps: [
      `First two characters of the ID "${messageID}": "${messageID.substring(0, 2)}".`,
      `Message number: ${messageNumber}.`,
      `Split the message on spaces: first word "${words[0]}", last word "${words[words.length - 1]}".`,
      `Remove everything that is not a letter or digit (replaceAll("[^A-Za-z0-9]", "")): "${first}" and "${last}".`,
      `Join with colons and change to upper case: ${hash}.`,
    ],
  };
}
