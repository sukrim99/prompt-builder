'use strict';

/**
 * Windows-safe atomic file writer & sharing-retry reader.
 *
 * Imported from D:\CODE-REPO\ECC\scripts\lib\atomic-write.js
 * Zero external dependencies (Node stdlib only).
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function readFileWithSharingRetry(filePath, options) {
  const deadline = performance.now() + 750;
  let attempts = 0;
  let sleeper;
  while (true) {
    try {
      return fs.readFileSync(filePath, options);
    } catch (error) {
      attempts += 1;
      const remaining = deadline - performance.now();
      if (process.platform !== 'win32'
        || !['EPERM', 'EACCES', 'EBUSY'].includes(error.code)
        || attempts >= 21 || remaining <= 0) throw error;
      sleeper ||= new Int32Array(new SharedArrayBuffer(4));
      Atomics.wait(sleeper, 0, 0, Math.min(25, remaining));
    }
  }
}

const DEFAULT_RENAME_RETRY_BUDGET_MS = 2000;
const RENAME_RETRY_MIN_WAIT_MS = 5;
const RENAME_RETRY_MAX_WAIT_MS = 25;

function renameRetryWaitMs(remaining) {
  const jittered = RENAME_RETRY_MIN_WAIT_MS
    + Math.random() * (RENAME_RETRY_MAX_WAIT_MS - RENAME_RETRY_MIN_WAIT_MS);
  return Math.min(remaining, jittered);
}

function renameAtomic(tempPath, resolvedPath, options) {
  const budget = options.renameRetryBudgetMs || DEFAULT_RENAME_RETRY_BUDGET_MS;
  const maxAttempts = Math.ceil(budget / RENAME_RETRY_MIN_WAIT_MS) + 1;
  const deadline = performance.now() + budget;
  let attempts = 0;
  let sleeper;
  while (true) {
    if (options.validateParent) options.validateParent();
    if (options.beforeRename) options.beforeRename();
    try {
      fs.renameSync(tempPath, resolvedPath);
      return;
    } catch (error) {
      attempts += 1;
      const remaining = deadline - performance.now();
      if (process.platform !== 'win32'
        || !['EPERM', 'EACCES', 'EBUSY'].includes(error.code)
        || attempts >= maxAttempts || remaining <= 0) throw error;
      sleeper ||= new Int32Array(new SharedArrayBuffer(4));
      Atomics.wait(sleeper, 0, 0, renameRetryWaitMs(remaining));
    }
  }
}

function readExistingFileMode(filePath) {
  try {
    return fs.statSync(filePath).mode & 0o777;
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
}

function writeFileAtomic(filePath, content, options = {}) {
  const resolvedPath = path.resolve(filePath);
  const parentDir = path.dirname(resolvedPath);
  const tempPath = path.join(
    parentDir,
    `.${path.basename(resolvedPath)}.${process.pid}.${crypto.randomBytes(8).toString('hex')}.tmp`
  );
  const mode = options.mode || 0o600;

  if (options.validateParent) options.validateParent();
  fs.mkdirSync(parentDir, { recursive: true });

  let descriptor;
  try {
    if (options.validateParent) options.validateParent();
    const existingMode = options.preserveExistingMode ? readExistingFileMode(resolvedPath) : undefined;
    descriptor = fs.openSync(tempPath, 'wx', existingMode ?? mode);
    if (options.validateParent) options.validateParent();
    fs.writeFileSync(descriptor, content, { encoding: options.encoding || 'utf8' });
    if (existingMode !== undefined) fs.fchmodSync(descriptor, existingMode);
    fs.fsyncSync(descriptor);
    fs.closeSync(descriptor);
    descriptor = undefined;
    renameAtomic(tempPath, resolvedPath, options);
  } catch (error) {
    if (descriptor !== undefined) {
      fs.closeSync(descriptor);
    }
    let parentUnchanged = true;
    try {
      if (options.validateParent) options.validateParent();
    } catch (_error) {
      parentUnchanged = false;
    }
    if (parentUnchanged) fs.rmSync(tempPath, { force: true });
    throw error;
  }

  return resolvedPath;
}

module.exports = {
  readFileWithSharingRetry,
  writeFileAtomic,
};
