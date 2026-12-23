const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const fs = require('fs/promises');
const path = require('path');
const { pathToFileURL } = require('url');
const { parse, serialize, cleanTags } = require('./notes-file');

let win, folder, known = '', quitting = false;
const IMAGE_TYPES = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'];
// The app's own folder. For a built .exe, the folder the .exe is in.
const appFolder = () => process.env.PORTABLE_EXECUTABLE_DIR ||
  (app.isPackaged ? path.dirname(process.execPath) : __dirname);
const config = () => path.join(app.getPath('userData'), 'config.json');
const store = () => path.join(folder, 'all-notes.md');

async function readText(file) {
  try {
    // Refuse non-UTF-8 files so saving can never corrupt them
    return new TextDecoder('utf-8', { fatal: true }).decode(await fs.readFile(file));
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

async function write(text) {
  const temp = store() + '.tmp';
  await fs.writeFile(temp, text, 'utf8');
  await fs.rename(temp, store());
  known = text;
}

// First run: bring over notes (and images) from the earlier versions. Originals are kept.
async function importOld() {
  let old;
  try { old = JSON.parse(await fs.readFile(config(), 'utf8')).folder; } catch {}
  old = old || path.join(app.getPath('documents'), 'Notes');
  const combined = await readText(path.join(old, 'all-notes.md'));
  if (combined !== null) return combined;
  const notes = [];
  for (const name of await fs.readdir(old).catch(() => [])) {
    if (!name.endsWith('.md') || name === 'deleted-notes.md') continue;
    const body = await readText(path.join(old, name));
    if (body !== null) notes.push({ title: name.slice(0, -3), tags: [], body });
  }
  return serialize(notes);
}

async function addImage(data, ext) {
  ext = ext.toLowerCase().replace('.', '');
  if (!IMAGE_TYPES.includes(ext)) throw new Error('Unsupported image type: ' + ext);
  await fs.mkdir(path.join(folder, 'images'), { recursive: true });
  const name = `images/${Date.now()}-${Math.floor(Math.random() * 10000)}.${ext}`;
  await fs.writeFile(path.join(folder, name), data);
  return `![image](${name})`;
}

const api = {
  async load() {
    let text = await readText(store());
    if (text === null) await write(text = await importOld());
    known = text;
    return { notes: parse(text), file: store(), base: pathToFileURL(folder + path.sep).href };
  },
  async save(notes) {
    const disk = await readText(store());
    let backup = null;
    // If something else changed the file, back it up before writing
    if (disk !== null && disk !== known) {
      backup = path.join(folder, `all-notes-backup-${Date.now()}.md`);
      await fs.writeFile(backup, disk, 'utf8');
    }
    await write(serialize(notes));
    return backup;
  },
  async remove(note) {
    if (!await ask(`Delete “${note.title}”? A copy is kept in deleted-notes.md.`)) return false;
    await fs.appendFile(path.join(folder, 'deleted-notes.md'), serialize([note]), 'utf8');
    return true;
  },
  addImage,
  async pickImages() {
    const r = await dialog.showOpenDialog(win, {
      properties: ['openFile', 'multiSelections'], filters: [{ name: 'Images', extensions: IMAGE_TYPES }]
    });
    const links = [];
    for (const f of r.canceled ? [] : r.filePaths) links.push(await addImage(await fs.readFile(f), path.extname(f)));
    return links;
  },
  tags: cleanTags,
  ask,
  quit() { quitting = true; win.close(); }
};

async function ask(message) {
  const r = await dialog.showMessageBox(win, { message, buttons: ['Yes', 'No'], defaultId: 1, cancelId: 1 });
  return r.response === 0;
}

app.whenReady().then(async () => {
  folder = appFolder();
  for (const [key, fn] of Object.entries(api)) ipcMain.handle(key, (_e, ...args) => fn(...args));

  win = new BrowserWindow({
    width: 1000, height: 650, autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  // Links in a note open in the normal browser, never inside the app
  const openLink = url => { if (/^https?:/.test(url)) shell.openExternal(url); };
  win.webContents.on('will-navigate', (e, url) => { e.preventDefault(); openLink(url); });
  win.webContents.setWindowOpenHandler(({ url }) => { openLink(url); return { action: 'deny' }; });
  win.on('close', e => {
    if (quitting) return;
    e.preventDefault();
    win.webContents.send('closing');
  });
  win.loadFile('index.html');
});

app.on('window-all-closed', () => app.quit());
