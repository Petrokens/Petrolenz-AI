function tagRelativePath(file, relativePath) {
  if (!file || !relativePath) return file;
  try {
    Object.defineProperty(file, 'webkitRelativePath', {
      value: relativePath,
      configurable: true,
      writable: false,
    });
  } catch {
    /* some environments reject redefining */
  }
  return file;
}

async function readFileEntry(entry, pathPrefix) {
  return new Promise((resolve) => {
    entry.file(
      (file) => {
        const rel = pathPrefix ? `${pathPrefix}/${file.name}` : file.name;
        resolve([tagRelativePath(file, rel)]);
      },
      () => resolve([]),
    );
  });
}

async function readDirectoryEntry(entry, pathPrefix) {
  const reader = entry.createReader();
  const collected = [];

  while (true) {
    const entries = await new Promise((resolve, reject) => {
      reader.readEntries(resolve, reject);
    });
    if (!entries?.length) break;

    for (const child of entries) {
      const childPath = pathPrefix ? `${pathPrefix}/${child.name}` : child.name;
      if (child.isFile) {
        collected.push(...(await readFileEntry(child, pathPrefix)));
      } else if (child.isDirectory) {
        collected.push(...(await readDirectoryEntry(child, childPath)));
      }
    }
  }

  return collected;
}

async function readEntry(entry, pathPrefix = '') {
  if (!entry) return [];
  if (entry.isFile) return readFileEntry(entry, pathPrefix);
  if (entry.isDirectory) {
    const root = pathPrefix || entry.name || '';
    return readDirectoryEntry(entry, root);
  }
  return [];
}

export async function walkDirectoryHandle(dirHandle, pathPrefix = '') {
  const files = [];
  if (!dirHandle || dirHandle.kind !== 'directory') return files;

  for await (const [name, handle] of dirHandle.entries()) {
    const rel = pathPrefix ? `${pathPrefix}/${name}` : name;
    if (handle.kind === 'file') {
      const file = await handle.getFile();
      files.push(tagRelativePath(file, rel));
    } else if (handle.kind === 'directory') {
      files.push(...(await walkDirectoryHandle(handle, rel)));
    }
  }
  return files;
}

/**
 * Collect every file from a drag-and-drop event (files, folders, or mixed).
 */
export async function collectFilesFromDataTransfer(dataTransfer) {
  if (!dataTransfer) return [];

  const items = dataTransfer.items?.length ? [...dataTransfer.items] : [];
  const fromEntries = [];

  if (items.length) {
    await Promise.all(
      items.map(async (item) => {
        if (item.kind !== 'file') return;
        const entry = item.webkitGetAsEntry?.() || item.getAsEntry?.();
        if (entry) {
          const prefix = entry.isDirectory ? entry.name : '';
          fromEntries.push(...(await readEntry(entry, prefix)));
        }
      }),
    );
  }

  if (fromEntries.length) return fromEntries;
  return dataTransfer.files?.length ? [...dataTransfer.files] : [];
}

export function dedupeFileList(files) {
  const seen = new Set();
  const out = [];
  for (const file of files || []) {
    if (!file?.name) continue;
    const rel = file.webkitRelativePath || file.name;
    const key = `${rel}:${file.size}:${file.lastModified}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(file);
  }
  return out;
}
