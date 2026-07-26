function reserveOrder(input) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) throw new Error("BUSY");
  try {
    return writeValidatedOrder(input);
  } finally {
    lock.releaseLock();
  }
}

function writeValidatedOrder(input) {
  return input;
}
