// js/editor.js
// NaviWriter editor helpers
// Temporary v1 editor surface using contenteditable.
// Later, this can be swapped for Tiptap without rewriting storage/app logic.
let useTiptap = false;
let editorEl = null;
let titleEl = null;
let saveStatusEl = null;
let wordCountEl = null;
let charCountEl = null;
let selectedImageEl = null;
const selectedGroupImages = new Set();
let imageResizePanel = null;

/**
 * Initialize editor DOM references.
 */
function initEditorElements() {
  editorEl = document.getElementById('editor');
  titleEl = document.getElementById('docTitle');
  saveStatusEl = document.getElementById('saveStatus');
  wordCountEl = document.getElementById('wordCount');
  charCountEl = document.getElementById('charCount');

  if (!editorEl) {
    console.warn('NaviEditor: #editor not found.');
  }

  if (!titleEl) {
    console.warn('NaviEditor: #docTitle not found.');
  }
}

/**
 * Get current editor HTML.
 */
function getEditorHtml() {
  if (useTiptap && window.NaviTiptap) {
    return window.NaviAssets?.serializeHtml ? NaviAssets.serializeHtml(NaviTiptap.getHtml()) : NaviTiptap.getHtml();
  }

  if (!editorEl) return '';
  return window.NaviAssets?.serializeHtml ? NaviAssets.serializeHtml(editorEl.innerHTML || '') : (editorEl.innerHTML || '');
}

/**
 * Set editor HTML.
 */
function setEditorHtml(html = '') {
  const safeHtml = html && String(html).trim()
    ? html
    : '<p></p>';

  if (useTiptap && window.NaviTiptap) {
    NaviTiptap.setHtml(safeHtml);
    requestAnimationFrame(() => { window.NaviAssets?.installEditorRecovery?.(editorEl); window.NaviAssets?.hydrateStable?.(editorEl); });
    updateCounts();
    return;
  }

  if (!editorEl) return;

  editorEl.innerHTML = safeHtml;
  requestAnimationFrame(() => { window.NaviAssets?.installEditorRecovery?.(editorEl); window.NaviAssets?.hydrateStable?.(editorEl); });
  updateCounts();
}

/**
 * Get editor plain text.
 */
function getEditorText() {
  if (useTiptap && window.NaviTiptap) {
    return NaviTiptap.getText();
  }

  if (!editorEl) return '';
  return editorEl.innerText || '';
}

/**
 * Get and normalize current document title.
 */
function getEditorTitle() {
  if (!titleEl) return 'Untitled Document';

  const title = titleEl.value.trim();
  return title || 'Untitled Document';
}

/**
 * Set document title field.
 */
function setEditorTitle(title = 'Untitled Document') {
  if (!titleEl) return;
  titleEl.value = title || 'Untitled Document';
}

/**
 * Convert editor state into a document patch object.
 */
function getEditorSnapshot() {
  const text = getEditorText();

  return {
    title: getEditorTitle(),
    content: getEditorHtml(),
    plainText: text,
    wordCount: countWords(text),
    charCount: countCharacters(text)
  };
}

/**
 * Load a document object into editor UI.
 */
function loadDocumentIntoEditor(document) {
  clearImageGroupSelection();
  if (!document) {
    setEditorTitle('Untitled Document');
    setEditorHtml('<p></p>');
    setSaveStatus('Ready');
    return;
  }

  setEditorTitle(document.title || 'Untitled Document');
  setEditorHtml(document.content || '<p></p>');
  setSaveStatus('Saved');
  updateCounts();
}

/**
 * Count words in text.
 */
function countWords(text = '') {
  const clean = String(text)
    .trim()
    .replace(/\s+/g, ' ');

  if (!clean) return 0;

  return clean.split(' ').filter(Boolean).length;
}

/**
 * Count characters in text.
 */
function countCharacters(text = '') {
  return String(text || '').length;
}

/**
 * Update visible word and character counts.
 */
function updateCounts() {
  const text = getEditorText();
  const words = countWords(text);
  const chars = countCharacters(text);

  if (wordCountEl) {
    wordCountEl.textContent = `${words} ${words === 1 ? 'word' : 'words'}`;
  }

  if (charCountEl) {
    charCountEl.textContent = `${chars} ${chars === 1 ? 'character' : 'characters'}`;
  }

  return {
    words,
    chars
  };
}

/**
 * Set save status text.
 */
function setSaveStatus(status = 'Saved') {
  if (!saveStatusEl) return;

  saveStatusEl.textContent = status;

  saveStatusEl.classList.remove(
    'status-saved',
    'status-saving',
    'status-unsaved',
    'status-error'
  );

  const normalized = String(status).toLowerCase();

  if (normalized.includes('saving')) {
    saveStatusEl.classList.add('status-saving');
  } else if (normalized.includes('unsaved')) {
    saveStatusEl.classList.add('status-unsaved');
  } else if (normalized.includes('error')) {
    saveStatusEl.classList.add('status-error');
  } else {
    saveStatusEl.classList.add('status-saved');
  }
}

/**
 * Run a document.execCommand command.
 * Temporary v1 behavior until Tiptap arrives.
 */
function runCommand(command, value = null) {
  if (useTiptap && window.NaviTiptap) {
    let mappedCommand = null;
    let mappedValue = value;

    if (command === 'bold') {
      mappedCommand = 'bold';
    } else if (command === 'italic') {
      mappedCommand = 'italic';
    } else if (command === 'underline') {
      mappedCommand = 'underline';
    } else if (command === 'strikeThrough') {
      mappedCommand = 'strikeThrough';
    } else if (command === 'insertUnorderedList') {
      mappedCommand = 'bulletList';
    } else if (command === 'insertOrderedList') {
      mappedCommand = 'orderedList';
    } else if (command === 'insertHorizontalRule') {
      mappedCommand = 'horizontalRule';
    } else if (command === 'foreColor') {
      mappedCommand = 'textColor';
    } else if (command === 'hiliteColor') {
      mappedCommand = 'highlightColor';
    } else if (command === 'removeFormat') {
      mappedCommand = 'removeFormat';
    } else if (command === 'undo') {
      mappedCommand = 'undo';
    } else if (command === 'redo') {
      mappedCommand = 'redo';
    } else if (command === 'fontName') {
      mappedCommand = 'fontFamily';
    } else if (command === 'fontSize') {
      mappedCommand = 'fontSize';
    } else if (command === 'justifyLeft') {
      mappedCommand = 'textAlign'; mappedValue = 'left';
    } else if (command === 'justifyCenter') {
      mappedCommand = 'textAlign'; mappedValue = 'center';
    } else if (command === 'justifyRight') {
      mappedCommand = 'textAlign'; mappedValue = 'right';
    } else if (command === 'indent') {
      mappedCommand = 'indent';
    } else if (command === 'outdent') {
      mappedCommand = 'outdent';
      } else if (command === 'inlineComment') {
  mappedCommand = 'inlineComment';
} else if (command === 'removeInlineComment') {
  mappedCommand = 'removeInlineComment';
    } else if (command === 'formatBlock') {
      const block =
        String(value || 'p')
          .replace(/[<>]/g, '')
          .toLowerCase();

      if (block === 'p' || block === 'paragraph') {
        mappedCommand = 'paragraph';
        mappedValue = null;
      } else if (block === 'blockquote') {
        mappedCommand = 'blockquote';
        mappedValue = null;
      } else if (/^h[1-6]$/.test(block)) {
        mappedCommand = 'heading';
        mappedValue = Number(block.replace('h', '')) || 1;
      }
    }

    if (mappedCommand) {
      const worked =
        NaviTiptap.run(mappedCommand, mappedValue);

      if (!worked) {
        console.warn(
          `Tiptap command failed: ${mappedCommand}`,
          mappedValue
        );
      }

      updateCounts();

      window.dispatchEvent(
        new CustomEvent('naviwriter:editor-input')
      );

      return;
    }

    console.warn(
      `Tiptap command not mapped yet: ${command}`,
      value
    );

    return;
  }

  if (!editorEl) return;

  editorEl.focus();

  try {
    document.execCommand(command, false, value);
  } catch (error) {
    console.warn(
      `NaviEditor command failed: ${command}`,
      error
    );
  }

  updateCounts();

  window.dispatchEvent(
    new CustomEvent('naviwriter:editor-input')
  );
}

/**
 * Apply heading/paragraph/blockquote style.
 */
function applyBlock(blockName = 'p') {
  const tag = String(blockName || 'p').toLowerCase();

  if (tag === 'blockquote') {
    runCommand('formatBlock', 'blockquote');
    return;
  }

  if (['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) {
    runCommand('formatBlock', tag);
  }
}

/**
 * Clear formatting from selection.
 */
function clearFormatting() {
  runCommand('removeFormat');
}

/**
 * Insert horizontal rule.
 */
function insertHorizontalRule() {
  runCommand('insertHorizontalRule');
}

/**
 * Insert a basic table.
 * Simple v1 table. Real table controls can come later.
 */
function insertBasicTable(rows = 2, cols = 2) {
  const rowCount = Math.max(1, Number(rows) || 2);
  const colCount = Math.max(1, Number(cols) || 2);

  if (useTiptap && window.NaviTiptap?.run) {
    const worked = window.NaviTiptap.run('insertTable', {
      rows: rowCount,
      cols: colCount,
      withHeaderRow: true
    });

    if (!worked) {
      NaviDialogs.notice('Table tools are not available in the Tiptap editor yet.', 'Editor notice');
      return;
    }

    updateCounts();
    window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
    return;
  }

  if (!editorEl) return;

  let html = '<table><tbody>';

  for (let r = 0; r < rowCount; r++) {
    html += '<tr>';

    for (let c = 0; c < colCount; c++) {
      html += r === 0
        ? '<th><br></th>'
        : '<td><br></td>';
    }

    html += '</tr>';
  }

  html += '</tbody></table><p></p>';

  runCommand('insertHTML', html);


}

/**
 * Insert plain text safely.
 */
function insertText(text = '') {
  runCommand('insertText', String(text));
}

/**
 * Insert HTML.
 */
function insertHtml(html = '') {
  runCommand('insertHTML', String(html));
}

/**
 * Focus editor.
 */
function focusEditor() {
  if (useTiptap && window.NaviTiptap) {
    NaviTiptap.focus();
    return;
  }

  if (editorEl) {
    editorEl.focus();
  }
}

/**
 * Toggle app focus mode.
 */
function toggleFocusMode() {
  document.body.classList.toggle('focus-mode');

  const isFocus = document.body.classList.contains('focus-mode');

  try {
    localStorage.setItem('naviwriter-focus-mode', isFocus ? 'true' : 'false');
  } catch {}

  return isFocus;
}

/**
 * Load saved focus mode preference.
 */
function loadFocusMode() {
  let enabled = false;

  try {
    enabled = localStorage.getItem('naviwriter-focus-mode') === 'true';
  } catch {
    enabled = false;
  }

  document.body.classList.toggle('focus-mode', enabled);

  return enabled;
}

let savedSelection = null;

function saveSelection() {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0) return;

  const range = selection.getRangeAt(0);

  if (editorEl && editorEl.contains(range.commonAncestorContainer)) {
    savedSelection = range.cloneRange();
  }
}

function restoreSelection() {
  if (!savedSelection) return;

  const selection = window.getSelection();

  if (!selection) return;

  selection.removeAllRanges();
  selection.addRange(savedSelection);
}

function getSelectedElement() {
  restoreSelection();

  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0) return null;

  let node = selection.anchorNode;

  if (!node) return null;

  if (node.nodeType === Node.TEXT_NODE) {
    node = node.parentElement;
  }

  return node;
}

function getSelectedCell() {
  const node = getSelectedElement();

  if (!node || !editorEl) return null;

  return node.closest('td, th');
}

function getSelectedRow() {
  const cell = getSelectedCell();
  return cell ? cell.closest('tr') : null;
}

function getSelectedTable() {
  const cell = getSelectedCell();
  return cell ? cell.closest('table') : null;
}

async function insertTablePrompt() {
  const values = await NaviDialogs.fields({title:'Insert Table',message:'Choose the table dimensions.',fields:[{name:'rows',label:'Rows',type:'number',value:3,min:1,max:100},{name:'cols',label:'Columns',type:'number',value:3,min:1,max:50}],submitText:'Insert Table'});
  if (!values) return;
  const rows = Number(values.rows);
  const cols = Number(values.cols);

  if (!Number.isFinite(rows) || !Number.isFinite(cols)) return;
  if (rows < 1 || cols < 1) return;

  insertBasicTable(rows, cols);
}

function addTableRowBelow() {
  if (useTiptap && window.NaviTiptap?.run) {
    const worked = window.NaviTiptap.run('addRowAfter');

    if (!worked) {
      NaviDialogs.notice('Click inside a table first.', 'Editor notice');
      return;
    }

    updateCounts();
    window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
    return;
  }

  const row = getSelectedRow();

  if (!row) {
    NaviDialogs.notice('Click inside a table cell first.', 'Editor notice');
    return;
  }

  const clone = row.cloneNode(true);

  clone.querySelectorAll('td, th').forEach(cell => {
    cell.innerHTML = '<br>';
  });

  row.after(clone);

  updateCounts();
  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
}

function deleteTableRow() {
  if (useTiptap && window.NaviTiptap?.run) {
    const worked = window.NaviTiptap.run('deleteRow');

    if (!worked) {
      NaviDialogs.notice('Click inside a table first.', 'Editor notice');
      return;
    }

    updateCounts();
    window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
    return;
  }

  const row = getSelectedRow();
  const table = getSelectedTable();

  if (!row || !table) {
    NaviDialogs.notice('Click inside a table cell first.', 'Editor notice');
    return;
  }

  const rows = table.querySelectorAll('tr');

  if (rows.length <= 1) {
    table.remove();
  } else {
    row.remove();
  }

  updateCounts();
  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
}

function addTableColumnRight() {
  if (useTiptap && window.NaviTiptap?.run) {
    const worked = window.NaviTiptap.run('addColumnAfter');

    if (!worked) {
      NaviDialogs.notice('Click inside a table first.', 'Editor notice');
      return;
    }

    updateCounts();
    window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
    return;
  }

  const cell = getSelectedCell();
  const table = getSelectedTable();

  if (!cell || !table) {
    NaviDialogs.notice('Click inside a table cell first.', 'Editor notice');
    return;
  }

  const cellIndex = Array.from(cell.parentElement.children).indexOf(cell);

  table.querySelectorAll('tr').forEach(row => {
    const cells = Array.from(row.children);
    const referenceCell = cells[cellIndex] || cells[cells.length - 1];
    const newCell = referenceCell.cloneNode(false);

    newCell.innerHTML = '<br>';

    referenceCell.after(newCell);
  });

  updateCounts();
  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
}

function deleteTableColumn() {
  if (useTiptap && window.NaviTiptap?.run) {
    const worked = window.NaviTiptap.run('deleteColumn');

    if (!worked) {
      NaviDialogs.notice('Click inside a table first.', 'Editor notice');
      return;
    }

    updateCounts();
    window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
    return;
  }

  const cell = getSelectedCell();
  const table = getSelectedTable();

  if (!cell || !table) {
    NaviDialogs.notice('Click inside a table cell first.', 'Editor notice');
    return;
  }

  const cellIndex = Array.from(cell.parentElement.children).indexOf(cell);

  table.querySelectorAll('tr').forEach(row => {
    const cells = Array.from(row.children);

    if (cells.length <= 1) {
      row.remove();
      return;
    }

    if (cells[cellIndex]) {
      cells[cellIndex].remove();
    }
  });

  if (!table.querySelector('tr')) {
    table.remove();
  }

  updateCounts();
  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
}

function updateTableColorControlAvailability() {
  const cellBgPicker = document.getElementById('cellBgPicker');
  const cellTextPicker = document.getElementById('cellTextPicker');

  const shouldDisable = false;

  [cellBgPicker, cellTextPicker].forEach(control => {
    if (!control) return;

    control.disabled = shouldDisable;
    control.title = '';
    control.classList.toggle('disabled-control', shouldDisable);
  });
}

function setSelectedCellBackground(color) {
  if (useTiptap && window.NaviTiptap) {
    if (!window.NaviTiptap.run('cellBackgroundColor', color)) NaviDialogs.notice('Click inside a table cell first.', 'Editor notice');
    return;
  }

  const cell = getSelectedCell();

  if (!cell) {
    NaviDialogs.notice('Click inside a table cell first.', 'Editor notice');
    return;
  }

  cell.style.backgroundColor = color;

  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
}

function setSelectedCellTextColor(color) {
  if (useTiptap && window.NaviTiptap) {
    if (!window.NaviTiptap.run('cellTextColor', color)) NaviDialogs.notice('Click inside a table cell first.', 'Editor notice');
    return;
  }

  const cell = getSelectedCell();

  if (!cell) {
    NaviDialogs.notice('Click inside a table cell first.', 'Editor notice');
    return;
  }

  cell.style.color = color;

  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
}

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(reader.error);

    reader.onload = () => {
      resolve(reader.result);
    };

    reader.readAsDataURL(file);
  });
}

async function insertImageFile(file) {
  if (!file) return false;
  const asset = window.NaviAssets?.addFile
    ? await NaviAssets.addFile(file, { sourceFormat:'manual', sourceFile:file.name })
    : null;
  const previewUrl = asset ? await NaviAssets.objectUrl(asset.id) : await readImageFile(file);
  const caption = typeof window.NaviWriterDialogs?.requestImageCaption === 'function'
    ? await window.NaviWriterDialogs.requestImageCaption({ file, dataUrl: previewUrl })
    : '';
  if (caption === null) return false;
  restoreSelection();
  const persistentSrc = asset ? NaviAssets.uri(asset.id) : previewUrl;
  if (useTiptap && window.NaviTiptap?.insertImage) {
    window.NaviTiptap.insertImage(persistentSrc, caption, asset?.id || '');
    requestAnimationFrame(() => { NaviAssets?.installEditorRecovery?.(editorEl); NaviAssets?.hydrateStable?.(editorEl); });
    updateCounts();
    window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
    return true;
  }
  const safeSrc = escapeHtmlForEditor(persistentSrc);
  const safeCaption = escapeHtmlForEditor(caption.trim());
  const altText = safeCaption || 'Inserted image';
  const assetAttr = asset ? ` data-navi-asset-id="${escapeHtmlForEditor(asset.id)}"` : '';
  insertHtml(`<figure class="editor-image-figure" data-image-figure="true"><img class="navi-editor-image" src="${safeSrc}"${assetAttr} alt="${altText}" data-width="75%" style="width:75%;max-width:100%;height:auto">${safeCaption ? `<figcaption class="image-caption">${safeCaption}</figcaption>` : ''}</figure><p><br></p>`);
  requestAnimationFrame(() => { NaviAssets?.installEditorRecovery?.(editorEl); NaviAssets?.hydrateStable?.(editorEl); });
  return true;
}

async function editImageCaptionFromElement(imageElement) {
  if (!imageElement) return false;
  const figure = imageElement.closest('figure.editor-image-figure');
  const existingCaption = figure?.querySelector('figcaption.image-caption')?.textContent?.trim() || imageElement.getAttribute('alt') || '';
  const nextCaption = typeof window.NaviWriterDialogs?.requestImageCaption === 'function'
    ? await window.NaviWriterDialogs.requestImageCaption({ dataUrl: imageElement.src, caption: existingCaption, mode: 'edit' })
    : existingCaption;
  if (nextCaption === null) return false;
  if (useTiptap && window.NaviTiptap?.updateImageCaptionBySrc) {
    const updated = window.NaviTiptap.updateImageCaptionBySrc(imageElement.src, nextCaption);
    if (updated) {
      updateCounts();
      window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
    }
    return updated;
  }
  if (!figure) return false;
  let captionElement = figure.querySelector('figcaption.image-caption');
  if (nextCaption) {
    if (!captionElement) {
      captionElement = document.createElement('figcaption');
      captionElement.className = 'image-caption';
      figure.appendChild(captionElement);
    }
    captionElement.textContent = nextCaption;
    imageElement.alt = nextCaption;
  } else {
    captionElement?.remove();
    imageElement.alt = 'Inserted image';
  }
  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
  return true;
}

function escapeHtmlForEditor(value) {
  return String(value || '').replace(/[&<>'"]/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[char]));
}

function setupImageResizeTools() {
  if (!editorEl) return;

  if (!imageResizePanel) {
    imageResizePanel = document.createElement('div');
    imageResizePanel.id = 'imageResizePanel';
    imageResizePanel.className = 'image-resize-panel hidden';

    imageResizePanel.innerHTML = `
      <span class="image-resize-label">Image</span>
      <button data-image-width="25%">25%</button>
      <button data-image-width="50%">50%</button>
      <button data-image-width="75%">75%</button>
      <button data-image-width="100%">100%</button>
      <button data-image-width="">Auto</button>
      <span class="image-resize-divider"></span>
      <button data-image-group-action="group" title="Ctrl/Command-click or Shift-click two to four images, then group them">Group</button>
      <button data-image-group-action="ungroup" title="Remove the selected image row">Ungroup</button>
      <span class="image-group-count" data-image-group-count>1 selected</span>
    `;

    document.body.appendChild(imageResizePanel);

    imageResizePanel.addEventListener('click', event => {
      const groupButton = event.target.closest('[data-image-group-action]');
      if (groupButton) {
        event.preventDefault();
        if (groupButton.dataset.imageGroupAction === 'group') groupSelectedImages();
        else ungroupSelectedImages();
        return;
      }

      const button = event.target.closest('[data-image-width]');

      if (!button) return;

      event.preventDefault();

      applySelectedImageWidth(
        button.dataset.imageWidth || null
      );
    });
  }

  editorEl.addEventListener('click', event => {
    const image = event.target.closest('img');

    if (image && editorEl.contains(image)) {
      if (event.ctrlKey || event.metaKey || event.shiftKey) {
        toggleImageGroupSelection(image);
      } else {
        clearImageGroupSelection();
        selectedGroupImages.add(image);
        image.classList.add('selected-image-group-member');
      }
      selectImageForResize(image);
      updateImageGroupPanelState();
      return;
    }

    if (
      imageResizePanel &&
      !event.target.closest('#imageResizePanel')
    ) {
      hideImageResizePanel();
    }
  });

  window.addEventListener('resize', () => {
    if (selectedImageEl) {
      positionImageResizePanel(selectedImageEl);
    }
  });
}

function imageGroupingItem(image) {
  if (!image) return null;
  const src = image.getAttribute('src') || '';
  let pos = null;
  try { pos = window.NaviTiptap?.getEditor?.()?.view?.posAtDOM?.(image, 0); } catch {}
  return {
    assetId: image.getAttribute('data-navi-asset-id') || window.NaviAssets?.idFrom?.(src) || '',
    src,
    pos: Number.isFinite(pos) ? pos : null
  };
}

function clearImageGroupSelection() {
  selectedGroupImages.forEach(image => image?.classList?.remove('selected-image-group-member'));
  selectedGroupImages.clear();
  updateImageGroupPanelState();
}

function toggleImageGroupSelection(image) {
  if (selectedGroupImages.has(image)) {
    selectedGroupImages.delete(image);
    image.classList.remove('selected-image-group-member');
  } else if (selectedGroupImages.size < 4) {
    selectedGroupImages.add(image);
    image.classList.add('selected-image-group-member');
  } else {
    window.NaviDiagnostics?.report?.({severity:'info',subsystem:'Images',message:'Image rows support a maximum of four images.',recovered:true});
  }
  updateImageGroupPanelState();
}

function updateImageGroupPanelState() {
  if (!imageResizePanel) return;
  const count = selectedGroupImages.size;
  const label = imageResizePanel.querySelector('[data-image-group-count]');
  if (label) label.textContent = `${count} selected`;
  const group = imageResizePanel.querySelector('[data-image-group-action="group"]');
  if (group) group.disabled = count < 2 || count > 4;
  const ungroup = imageResizePanel.querySelector('[data-image-group-action="ungroup"]');
  const active = Array.from(selectedGroupImages).some(image => image.closest('figure')?.dataset?.imageGroupId);
  if (ungroup) ungroup.disabled = !active;
}

function orderedSelectedGroupImages() {
  return Array.from(selectedGroupImages).sort((a, b) => {
    const position = a.compareDocumentPosition(b);
    return position & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });
}

function groupSelectedImages() {
  const images = orderedSelectedGroupImages();
  if (images.length < 2 || images.length > 4) return false;
  const items = images.map(imageGroupingItem).filter(Boolean);
  const groupId = crypto.randomUUID?.() || `image-group-${Date.now()}`;
  const columns = images.length === 4 ? 2 : images.length;
  const ok = window.NaviTiptap?.updateImageGrouping?.(items, groupId, columns);
  if (!ok) return false;
  clearImageGroupSelection();
  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
  setSaveStatus('Image row grouped');
  return true;
}

function ungroupSelectedImages() {
  const selected = orderedSelectedGroupImages();
  const groupIds = new Set(selected.map(image => image.closest('figure')?.dataset?.imageGroupId).filter(Boolean));
  if (!groupIds.size) return false;
  const root = editorEl.querySelector('.ProseMirror') || editorEl;
  const images = Array.from(root.querySelectorAll('figure[data-image-group-id] img'))
    .filter(image => groupIds.has(image.closest('figure')?.dataset?.imageGroupId));
  const items = images.map(imageGroupingItem).filter(Boolean);
  const ok = window.NaviTiptap?.updateImageGrouping?.(items, null, 0);
  if (!ok) return false;
  clearImageGroupSelection();
  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
  setSaveStatus('Image row ungrouped');
  return true;
}

function selectImageForResize(image) {
  if (!image) return;

  if (selectedImageEl) {
    selectedImageEl.classList.remove('selected-editor-image');
  }

  selectedImageEl = image;
  selectedImageEl.classList.add('selected-editor-image');

  positionImageResizePanel(image);
}

function positionImageResizePanel(image) {
  if (!imageResizePanel || !image) return;

  // Show invisibly first so we can measure the real width.
  imageResizePanel.classList.remove('hidden');
  imageResizePanel.style.visibility = 'hidden';
  imageResizePanel.style.left = '0px';
  imageResizePanel.style.top = '0px';

  const rect = image.getBoundingClientRect();
  const panelRect = imageResizePanel.getBoundingClientRect();

  const panelWidth = panelRect.width;
  const panelHeight = panelRect.height;

  let left =
    rect.left + rect.width / 2 - panelWidth / 2;

  let top =
    rect.top - panelHeight - 10;

  left = Math.max(
    8,
    Math.min(window.innerWidth - panelWidth - 8, left)
  );

  if (top < 8) {
    top = rect.bottom + 10;
  }

  top = Math.max(
    8,
    Math.min(window.innerHeight - panelHeight - 8, top)
  );

  imageResizePanel.style.left = `${left}px`;
  imageResizePanel.style.top = `${top}px`;
  imageResizePanel.style.visibility = 'visible';
}

function hideImageResizePanel() {
  if (selectedImageEl) {
    selectedImageEl.classList.remove('selected-editor-image');
  }

  selectedImageEl = null;

  if (imageResizePanel) {
    imageResizePanel.classList.add('hidden');
  }
}

function applySelectedImageWidth(width) {
  if (!selectedImageEl) return;

  const src = selectedImageEl.getAttribute('src');
  const assetId = selectedImageEl.getAttribute('data-navi-asset-id') || window.NaviAssets?.idFrom?.(src) || '';

  if (width) {
    selectedImageEl.setAttribute('data-width', width);
    selectedImageEl.style.width = width;
    selectedImageEl.style.maxWidth = '100%';
    selectedImageEl.style.height = 'auto';
  } else {
    selectedImageEl.removeAttribute('data-width');
    selectedImageEl.removeAttribute('width');
    selectedImageEl.style.width = '';
    selectedImageEl.style.maxWidth = '100%';
    selectedImageEl.style.height = 'auto';
  }

  if (
    useTiptap &&
    window.NaviTiptap?.updateImageWidthBySrc &&
    src
  ) {
    window.NaviTiptap.updateImageWidthBySrc(
      src,
      width,
      assetId
    );
    requestAnimationFrame(async () => {
      await window.NaviAssets?.installEditorRecovery?.(editorEl); window.NaviAssets?.hydrateStable?.(editorEl);
      const refreshed = assetId ? editorEl?.querySelector?.(`img[data-navi-asset-id="${CSS.escape(assetId)}"]`) : null;
      if (refreshed) { selectedImageEl = refreshed; selectedImageEl.classList.add('selected-editor-image'); positionImageResizePanel(refreshed); }
    });
  }

  updateCounts();
  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));

  positionImageResizePanel(selectedImageEl);
}


/**
 * Setup toolbar controls.
 */

function clampToolbarFontSize(value) {
  return Math.max(1, Math.min(400, Math.round(Number(value) || 16)));
}

function applyToolbarFormattingState(state = null) {
  if (!state) return;
  const toggleMap = {
    bold: state.bold,
    italic: state.italic,
    underline: state.underline,
    strikeThrough: state.strikeThrough,
    insertUnorderedList: state.bulletList,
    insertOrderedList: state.orderedList,
    justifyLeft: state.alignment === 'left',
    justifyCenter: state.alignment === 'center',
    justifyRight: state.alignment === 'right'
  };
  Object.entries(toggleMap).forEach(([command, active]) => {
    document.querySelectorAll(`#toolbar [data-command="${command}"]`).forEach(button => {
      button.classList.toggle('active', Boolean(active));
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  });
  const paragraph = document.getElementById('paragraphSelect');
  if (paragraph && state.block && Array.from(paragraph.options).some(option => option.value === state.block)) paragraph.value = state.block;
  const font = document.getElementById('fontSelect');
  if (font && state.fontFamily) {
    const option = Array.from(font.options).find(item => item.value.toLowerCase() === String(state.fontFamily).toLowerCase());
    if (option) font.value = option.value;
  }
  const size = document.getElementById('fontSizeSelect');
  if (size && document.activeElement !== size) size.value = String(clampToolbarFontSize(state.fontSize));
  const textColor = document.getElementById('textColorPicker');
  if (textColor && /^#[0-9a-f]{6}$/i.test(state.textColor || '')) textColor.value = state.textColor;
  const highlight = document.getElementById('highlightColorPicker');
  if (highlight && /^#[0-9a-f]{6}$/i.test(state.highlightColor || '')) highlight.value = state.highlightColor;
}

function refreshToolbarFormattingState() {
  if (useTiptap && window.NaviTiptap?.getFormattingState) applyToolbarFormattingState(window.NaviTiptap.getFormattingState());
}

function setupToolbar() {
  const toolbar = document.getElementById('toolbar');

  if (!toolbar) return;

  window.addEventListener('naviwriter:formatting-state', event => applyToolbarFormattingState(event.detail));
  document.addEventListener('selectionchange', () => {
    if (!useTiptap && editorEl?.contains(document.getSelection()?.anchorNode)) refreshToolbarFormattingState();
  });
  queueMicrotask(refreshToolbarFormattingState);

  toolbar.addEventListener('click', event => {
    const button = event.target.closest('button');

    if (!button) return;

    const command = button.dataset.command;
    const value = button.dataset.value;

    if (command) {
      runCommand(command, value || null);
    }
  });

  const paragraphSelect = document.getElementById('paragraphSelect');

  if (paragraphSelect) {
    paragraphSelect.onchange = event => {
      applyBlock(event.target.value);
      queueMicrotask(refreshToolbarFormattingState);
    };
  }

  const fontSelect = document.getElementById('fontSelect');

  if (fontSelect) {
    fontSelect.onchange = event => {
      const fontName = event.target.value;

      if (fontName) {
        runCommand('fontName', fontName);
      }
    };
  }

  const fontSizeSelect = document.getElementById('fontSizeSelect');

  if (fontSizeSelect) {
    const commitFontSize = event => {
      const size = clampToolbarFontSize(event.target.value);
      event.target.value = String(size);
      runCommand('fontSize', `${size}px`);
      queueMicrotask(refreshToolbarFormattingState);
    };
    fontSizeSelect.onchange = commitFontSize;
    fontSizeSelect.onkeydown = event => {
      if (event.key === 'Enter') { event.preventDefault(); commitFontSize(event); editorEl?.focus(); }
    };
  }

  const textColorPicker = document.getElementById('textColorPicker');

  if (textColorPicker) {
    textColorPicker.oninput = event => {
      runCommand('foreColor', event.target.value);
    };
  }

  const highlightColorPicker = document.getElementById('highlightColorPicker');

  if (highlightColorPicker) {
    highlightColorPicker.oninput = event => {
      runCommand('hiliteColor', event.target.value);
    };
  }

  const quoteBtn = document.getElementById('quoteBtn');

  if (quoteBtn) {
    quoteBtn.onclick = () => {
      applyBlock('blockquote');
    };
  }

  const hrBtn = document.getElementById('hrBtn');

  if (hrBtn) {
    hrBtn.onclick = () => {
      insertHorizontalRule();
    };
  }

  const clearFormatBtn = document.getElementById('clearFormatBtn');

  if (clearFormatBtn) {
    clearFormatBtn.onclick = () => {
      clearFormatting();
    };
  }
  const insertTableBtn = document.getElementById('insertTableBtn');

  if (insertTableBtn) {
    insertTableBtn.onclick = () => {
      insertTablePrompt();
    };
  }

  const addRowBtn = document.getElementById('addRowBtn');

  if (addRowBtn) {
    addRowBtn.onclick = () => {
      addTableRowBelow();
    };
  }

  const deleteRowBtn = document.getElementById('deleteRowBtn');

  if (deleteRowBtn) {
    deleteRowBtn.onclick = () => {
      deleteTableRow();
    };
  }

  const addColBtn = document.getElementById('addColBtn');

  if (addColBtn) {
    addColBtn.onclick = () => {
      addTableColumnRight();
    };
  }

  const deleteColBtn = document.getElementById('deleteColBtn');

  if (deleteColBtn) {
    deleteColBtn.onclick = () => {
      deleteTableColumn();
    };
  }

  const cellBgPicker = document.getElementById('cellBgPicker');

  if (cellBgPicker) {
    cellBgPicker.oninput = event => {
      setSelectedCellBackground(event.target.value);
    };
  }

  const cellTextPicker = document.getElementById('cellTextPicker');

  if (cellTextPicker) {
    cellTextPicker.oninput = event => {
      setSelectedCellTextColor(event.target.value);
    };
  }

  const insertImageBtn = document.getElementById('insertImageBtn');
  const imageInput = document.getElementById('imageInput');

  if (insertImageBtn && imageInput) {
    insertImageBtn.onclick = () => {
      saveSelection();
      imageInput.click();
    };

    imageInput.onchange = async event => {
      const file = event.target.files?.[0];

      if (file) {
        await insertImageFile(file);
      }

      event.target.value = '';
    };
  }
}

/**
 * Setup keyboard shortcuts directly on editor.
 */
function setupEditorShortcuts() {
  if (!editorEl) return;

  editorEl.addEventListener('keydown', event => {
    const mod = event.ctrlKey || event.metaKey;

    if (!mod) return;

    const key = event.key.toLowerCase();

    if (key === 'b') {
      event.preventDefault();
      runCommand('bold');
    }

    if (key === 'i') {
      event.preventDefault();
      runCommand('italic');
    }

    if (key === 'u') {
      event.preventDefault();
      runCommand('underline');
    }

    if (key === 's') {
      event.preventDefault();
      window.dispatchEvent(new CustomEvent('naviwriter:manual-save'));
    }

    if (event.shiftKey && key === 'x') {
      event.preventDefault();
      runCommand('strikeThrough');
    }

    if (event.altKey && key === '1') {
      event.preventDefault();
      applyBlock('h1');
    }

    if (event.altKey && key === '2') {
      event.preventDefault();
      applyBlock('h2');
    }

    if (event.altKey && key === '3') {
      event.preventDefault();
      applyBlock('h3');
    }

    if (event.altKey && key === '0') {
      event.preventDefault();
      applyBlock('p');
    }
  });
}

/**
 * Setup editor input listeners.
 */
function setupEditorInput(onChange, options = {}) {
  if (!editorEl) return;
  const listenToEditor = options.listenToEditor !== false;

  editorEl.addEventListener('keyup', saveSelection);
  editorEl.addEventListener('mouseup', saveSelection);
  editorEl.addEventListener('focus', saveSelection);
  editorEl.addEventListener('dblclick', event => {
    const image = event.target.closest?.('figure.editor-image-figure img, img.navi-editor-image');
    if (!image) return;
    event.preventDefault();
    editImageCaptionFromElement(image);
  });

  if (listenToEditor) {
    editorEl.addEventListener('input', () => {
      updateCounts();
      setSaveStatus('Unsaved');
      if (typeof onChange === 'function') {
        onChange();
      }
      window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
    });
  }

  if (titleEl) {
    titleEl.addEventListener('input', () => {
      setSaveStatus('Unsaved');
      if (typeof onChange === 'function') {
        onChange();
      }
      window.dispatchEvent(new CustomEvent('naviwriter:title-input'));
    });
  }
}

function waitForTiptapReady(timeoutMs = 6000) {
  if (!window.NaviTiptapReady) {
    return Promise.resolve(false);
  }
  let timeoutId = null;
  const timeout = new Promise(resolve => {
    timeoutId = setTimeout(() => resolve(false), timeoutMs);
  });
  return Promise.race([
    Promise.resolve(window.NaviTiptapReady).catch(error => {
      console.warn('NaviEditor: Tiptap readiness failed.', error);
      return false;
    }),
    timeout
  ]).finally(() => clearTimeout(timeoutId));
}

/**
 * Initialize editor layer.
 */
async function initEditor(options = {}) {
  initEditorElements();
  setSaveStatus('Engine: loading...');

  const tiptapReady = await waitForTiptapReady(6000);
  const canUseTiptap = Boolean(
    tiptapReady &&
    window.NaviTiptap &&
    typeof window.NaviTiptap.initTiptapEditor === 'function' &&
    editorEl
  );

  if (canUseTiptap) {
    try {
      const instance = window.NaviTiptap.initTiptapEditor({
        element: editorEl,
        content: editorEl.innerHTML || '<p></p>',
        onSelectionChange(state) {
          applyToolbarFormattingState(state);
        },
        onChange() {
          updateCounts();
          setSaveStatus('Unsaved');
          if (typeof options.onChange === 'function') {
            options.onChange();
          }
          window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
        }
      });
      useTiptap = Boolean(instance);
    } catch (error) {
      console.warn('NaviEditor: Tiptap initialization failed. Using fallback.', error);
      window.NaviTiptapLastError = error?.message || String(error);
      useTiptap = false;
    }
  } else {
    useTiptap = false;
  }

  if (!useTiptap && editorEl) {
    editorEl.setAttribute('contenteditable', 'true');
  }

  setupToolbar();
  updateTableColorControlAvailability();
  setupEditorShortcuts();
  setupEditorInput(options.onChange, {
    listenToEditor: !useTiptap
  });
  setupImageResizeTools();
  loadFocusMode();
  updateCounts();

  const engineStatus = document.getElementById('engineStatus');
  if (engineStatus) {
    engineStatus.textContent = useTiptap
      ? 'Engine: Tiptap'
      : (window.NaviTiptapLastError
          ? `Engine: fallback (${window.NaviTiptapLastError})`
          : 'Engine: fallback editor');
    engineStatus.classList.remove(
      'engine-tiptap',
      'engine-fallback',
      'engine-error'
    );
    engineStatus.classList.add(
      useTiptap ? 'engine-tiptap' : (window.NaviTiptapLastError ? 'engine-error' : 'engine-fallback')
    );
  }
  console.log(
    useTiptap
      ? 'NaviWriter: Tiptap engine active.'
      : 'NaviWriter: contenteditable fallback active.'
  );
  return useTiptap;
}

function getEditorStats() {
  const text = getEditorText();
  const words = countWords(text);
  const chars = countCharacters(text);

  const paragraphs = editorEl
    ? editorEl.querySelectorAll('p, div, li, blockquote').length
    : 0;

  const headings = editorEl
    ? editorEl.querySelectorAll('h1, h2, h3, h4, h5, h6').length
    : 0;

  const readingMinutes = Math.max(1, Math.ceil(words / 225));

  return {
    words,
    chars,
    paragraphs,
    headings,
    readingMinutes
  };
}

function buildOutline() {
  if (!editorEl) return [];

  const headings = Array.from(editorEl.querySelectorAll('h1, h2, h3, h4, h5, h6'));

  return headings.map((heading, index) => {
    if (!heading.id) {
      heading.id = `heading-${Date.now()}-${index}`;
    }

    return {
      id: heading.id,
      text: heading.innerText.trim() || 'Untitled heading',
      level: heading.tagName.toLowerCase()
    };
  });
}

function scrollToHeading(id) {
  const heading = document.getElementById(id);

  if (!heading) return;

  heading.scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  });
}

function replaceAllInEditor(query, replacement) {
  const needle = String(query || '');

  if (!needle) {
    return 0;
  }

  const html = getEditorHtml();

  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;

  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const regex = new RegExp(escaped, 'gi');

  let count = 0;

  const walker = document.createTreeWalker(
    wrapper,
    NodeFilter.SHOW_TEXT,
    null
  );

  const nodes = [];

  while (walker.nextNode()) {
    nodes.push(walker.currentNode);
  }

  nodes.forEach(node => {
    const original = node.nodeValue || '';

    const next = original.replace(regex, match => {
      count++;
      return replacement || '';
    });

    node.nodeValue = next;
  });

  if (count > 0) {
    setEditorHtml(wrapper.innerHTML);
    updateCounts();
    window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
  }

  return count;
}

function findNextText(query) {
  if (!query || !editorEl) return false;

  editorEl.focus();

  try {
    return window.find(query, false, false, true, false, false, false);
  } catch {
    return false;
  }
}

function replaceCurrentSelection(query, replacement) {
  const tiptap = window.NaviTiptap?.getEditor?.();
  if (tiptap) {
    const { from, to } = tiptap.state.selection;
    if (from === to) return false;
    const selectedText = tiptap.state.doc.textBetween(from, to, '');
    if (query && selectedText.toLowerCase() !== String(query).toLowerCase()) {
      return false;
    }
    return tiptap
      .chain()
      .focus()
      .insertContentAt({ from, to }, replacement || '')
      .run();
  }

  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return false;
  const selectedText = selection.toString();
  if (!selectedText) return false;
  if (query && selectedText.toLowerCase() !== String(query).toLowerCase()) {
    return false;
  }
  document.execCommand('insertText', false, replacement || '');
  updateCounts();
  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
  return true;
}

function replaceAllText(query, replacement) {
  if (!query || !editorEl) return 0;

  const target = String(query);
  const replaceWith = String(replacement || '');

  let count = 0;

  const walker = document.createTreeWalker(
    editorEl,
    NodeFilter.SHOW_TEXT,
    null
  );

  const textNodes = [];

  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }

  textNodes.forEach(node => {
    const original = node.nodeValue;

    if (!original || !original.includes(target)) return;

    const next = original.split(target).join(replaceWith);

    if (next !== original) {
      count += original.split(target).length - 1;
      node.nodeValue = next;
    }
  });

  if (count > 0) {
    updateCounts();
    window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
  }

  return count;
}
function getFrequentWords(limit = 12) {
  const text = getEditorText().toLowerCase();

  const stopWords = new Set([
    'the','and','but','for','are','was','were','with','that','this','from',
    'you','your','her','his','they','them','she','him','had','has','have',
    'not','all','out','who','what','when','where','why','how','into','over',
    'there','their','then','than','too','very','just','like','said','says',
    'can','could','would','should','will','shall','did','does','done','been',
    'being','about','after','before','because','through'
  ]);

  const words = text
    .replace(/[^a-z0-9'\s-]/gi, ' ')
    .split(/\s+/)
    .map(word => word.trim())
    .filter(word => word.length > 2 && !stopWords.has(word));

  const map = new Map();

  words.forEach(word => {
    map.set(word, (map.get(word) || 0) + 1);
  });

  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([text, count]) => ({ text, count }));
}

function getFrequentPhrases(size = 3, limit = 12) {
  const text = getEditorText().toLowerCase();

  const words = text
    .replace(/[^a-z0-9'\s-]/gi, ' ')
    .split(/\s+/)
    .map(word => word.trim())
    .filter(word => word.length > 2);

  const map = new Map();

  for (let i = 0; i <= words.length - size; i++) {
    const phrase = words.slice(i, i + size).join(' ');

    if (!phrase.trim()) continue;

    map.set(phrase, (map.get(phrase) || 0) + 1);
  }

  return Array.from(map.entries())
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([text, count]) => ({ text, count }));
}

function getHeadingWordCounts() {
  if (!editorEl) return [];
  const root = editorEl.querySelector(':scope > .ProseMirror') || editorEl.querySelector('.ProseMirror') || editorEl;
  const blocks = Array.from(root.children);
  const sections = [];
  let current = null;
  blocks.forEach(block => {
    const tag = block.tagName?.toLowerCase();
    if (/^h[1-6]$/.test(tag || '')) {
      if (!block.id) block.id = `heading-${Date.now()}-${sections.length}`;
      current = { id:block.id, title:block.innerText.trim() || 'Untitled heading', level:tag, words:0 };
      sections.push(current);
      return;
    }
    if (current) current.words += countWords(block.innerText || '');
  });
  return sections;
}

function getEndnoteCount() {
  if (!editorEl) return 0;
  return editorEl.querySelectorAll('.endnotes li').length;
}

function insertEndnote(noteText = '') {
  if (!editorEl) return false;

  noteText = String(noteText || '').trim();
  if (!noteText) return false;

  let endnotes = editorEl.querySelector('.endnotes');

  if (!endnotes) {
    editorEl.insertAdjacentHTML(
      'beforeend',
      '<section class="endnotes"><h2>Endnotes</h2><ol></ol></section>'
    );

    endnotes = editorEl.querySelector('.endnotes');
  }

  const list = endnotes.querySelector('ol');
  const number = list.children.length + 1;
  const stamp = `${Date.now()}-${number}`;
  const noteId = `endnote-${stamp}`;
  const refId = `endnote-ref-${stamp}`;

  runCommand('insertHTML', `<sup class="endnote-ref" id="${refId}"><a href="#${noteId}" aria-label="Endnote ${number}">[${number}]</a></sup>`);

  const item = document.createElement('li');
  item.id = noteId;
  item.innerHTML = `${escapeHtml(noteText)} <a class="endnote-backref" href="#${refId}" aria-label="Return to endnote reference ${number}">↩</a>`;
  list.appendChild(item);

  updateCounts();
  window.dispatchEvent(new CustomEvent('naviwriter:editor-input'));
  return true;
}

function getHeadingInventory() {
  if (!editorEl) return [];
  const root = editorEl.querySelector?.('.ProseMirror,[contenteditable="true"]') || editorEl;
  return Array.from(root.querySelectorAll('h1,h2,h3,h4,h5,h6')).map((heading, index) => ({
    level: Number(heading.tagName.slice(1)),
    title: heading.textContent.trim() || `Untitled heading ${index + 1}`
  }));
}

function splitByHeadings(levels = [1, 2]) {
  if (!editorEl) return [];
  const root = editorEl.querySelector?.('.ProseMirror,[contenteditable="true"]') || editorEl;
  const wanted = new Set(levels.map(Number));
  const docs = [];
  let current = null;
  Array.from(root.children).forEach(block => {
    const match = /^H([1-6])$/.exec(block.tagName || '');
    if (match && wanted.has(Number(match[1]))) {
      if (current) docs.push(current);
      current = { title: block.textContent.trim() || 'Split Document', content: block.outerHTML };
    } else if (current) current.content += block.outerHTML;
  });
  if (current) docs.push(current);
  return docs;
}

/**
 * Expose API globally.
 */
window.NaviEditor = {
  initEditor,
  initEditorElements,

  getEditorHtml,
  setEditorHtml,
  getEditorText,

  getEditorTitle,
  setEditorTitle,
  getEditorSnapshot,
  loadDocumentIntoEditor,

  countWords,
  countCharacters,
  updateCounts,
  getEditorStats,
  buildOutline,
  scrollToHeading,
  findNextText,
  replaceCurrentSelection,
  replaceAllText,
  replaceAllInEditor,

  setSaveStatus,

  runCommand,
  applyBlock,
  clearFormatting,
  insertHorizontalRule,

  insertBasicTable,
  insertTablePrompt,
  addTableRowBelow,
  deleteTableRow,
  addTableColumnRight,
  deleteTableColumn,
  setSelectedCellBackground,
  setSelectedCellTextColor,
  insertImageFile,

  insertText,
  insertHtml,

  focusEditor,
  toggleFocusMode,
  loadFocusMode,

  getFrequentWords,
  getFrequentPhrases,
  getHeadingWordCounts,
  insertEndnote,
  splitByHeadings,
  getHeadingInventory,
};

