# ReCall Blog — Product Requirements Document (PRD)

**Product:** ReCall  
**Feature:** Blog / Block-based Knowledge Editor  
**Document status:** Draft  
**Scope:** Blog feature, including dashboard, editing, reading, storage, and phased delivery

---

## 1. Overview

ReCall Blog is a document-writing and knowledge-organizing feature inside ReCall. It will allow users to create and maintain flexible documents—from short notes to technical articles, Java tutorials, system-design documentation, and interview-preparation guides.

The editor should be inspired by the flexibility of Notion’s block-based editor, while fitting into ReCall’s existing product and technical architecture.

### Product principle

**Users should be able to write freely without being forced into predefined document fields or templates.** Titles, icons, covers, and organization metadata are optional. A user should be able to open a new document and start writing immediately.

---

## 2. Problem statement

Users need a flexible space within ReCall to create, format, organize, and read technical knowledge. A conventional form-based editor would be too restrictive for long-form, structured content, code examples, media, and evolving notes.

The Blog feature should provide:
- A simple place to find and manage documents.
- A free-flowing writing experience.
- Structured content blocks for technical and general writing.
- Reliable automatic saving.
- A comfortable full-screen reading experience.
- A way to organize documents as the library grows.

---

## 3. Goals

### Primary goals
1. Provide a dedicated Blog dashboard.
2. Allow users to create documents and begin writing immediately.
3. Support rich text, headings, lists, and slash-command block insertion.
4. Automatically save document content and metadata.
5. Store content using ReCall’s existing infrastructure.
6. Provide a full-screen reading mode.

### Secondary goals
- Make technical writing especially convenient with code blocks and callouts.
- Support media and attachments.
- Provide document organization tools.
- Extend the editor over time with templates, history, sharing, and linking.

### Non-goals for the first release
- Real-time collaborative editing.
- Advanced spreadsheet formulas.
- Comments, backlinks, and page linking.
- Full folder or nested-page hierarchy.
- Advanced document templates.
- PDF and Markdown import/export.

These may be considered in later phases.

---

## 4. Target users and use cases

### Target users
- ReCall users who maintain personal knowledge and notes.
- Developers writing tutorials, code explanations, and technical documentation.
- Learners organizing study notes and interview preparation.
- Users creating long-form documents that need structure and embedded content.

### Key use cases
- Create a blank document and start writing.
- Format text and structure a document using headings and lists.
- Insert code, tables, images, links, and other content blocks.
- Save work automatically without manually pressing Save.
- Find, favorite, rename, duplicate, archive, or delete documents.
- Read a document in a clean, distraction-free view.

---

## 5. User experience and journeys

### 5.1 Open the Blog dashboard
1. The user selects **Blog** from ReCall’s navigation.
2. The Blog dashboard opens.
3. The user can search, sort, filter, or change the layout.
4. The user can open an existing document or create a new one.

### 5.2 Create a document
1. The user selects **New Blog**.
2. A full-screen editor opens with a blank document.
3. The document starts with an optional title, icon, cover, and properties.
4. The user can ignore these fields and begin typing.
5. Formatting and content blocks can be added as needed.
6. The document saves automatically.
7. The user can return to the dashboard.

### 5.3 Read a document
1. The user opens a document from the dashboard.
2. ReCall displays the content in a full-screen reading view.
3. The user can navigate via the table of contents, when available.
4. The user can switch to editing or return to the dashboard.

---

## 6. Functional requirements

### 6.1 Blog dashboard

The dashboard must provide:

| Requirement | Description |
|---|---|
| New Blog | Create and open a blank document. |
| Search | Search document titles. |
| Recent | Display recently edited documents. |
| All Blogs | Display all documents. |
| Favorites | Display starred documents. |
| Sorting | Sort by newest, oldest, or recently edited. |
| Grid/List | Switch between grid and list views. |
| Rename | Change a document title. |
| Duplicate | Create a copy of a document. |
| Delete | Delete a document. |
| Archive | Hide a document without deleting it. |
| Categories | Organize documents by topic. |
| Tags | Assign multiple labels to a document. |
| Author | Display the document creator. |

Each document card should display:
- Title.
- Author.
- Last-updated date.
- Content preview.

### 6.2 Document creation and properties

When a user creates a document, the editor should open immediately.

| Property | Requirement |
|---|---|
| Title | Optional. The document can remain untitled. |
| Icon | Optional emoji or icon. |
| Cover | Optional uploaded or selected image. |
| Author | Automatically assigned. |
| Category | Optional. |
| Tags | Optional; multiple tags allowed. |
| Favorite | Allow starring a document. |
| Theme | Allow selecting a document appearance. |
| Word count | Display document word count. |

**Acceptance criteria**
- A new document opens without requiring metadata.
- The user can begin typing immediately.
- The title, icon, cover, category, and tags can be omitted.
- The author is assigned automatically.

### 6.3 Free-flowing editor

The editor must support natural writing and content formatting. Users should not have to choose a block type before they begin writing.

#### Text formatting toolbar
When text is selected, display a floating toolbar with:
- Bold.
- Italic.
- Underline.
- Strikethrough.
- Inline code.
- Text color.
- Background highlight.
- Hyperlink.
- Comment (planned for a later phase).
- Clear formatting.

#### Heading support
- Heading 1.
- Heading 2.
- Heading 3.
- Normal text.
- Collapsible heading sections.

#### Lists and indentation
- Bulleted lists.
- Numbered lists.
- Nested lists.
- Checklists and to-do lists.
- Indented paragraphs.

**Expected keyboard behavior**
- Enter creates the next list item where applicable.
- Tab indents a list item where supported.

### 6.4 Slash commands

Typing `/` in the editor should open a searchable block-insertion menu at the cursor.

| Command | Action |
|---|---|
| `/text` | Normal paragraph |
| `/h1` | Heading 1 |
| `/h2` | Heading 2 |
| `/h3` | Heading 3 |
| `/bullet` | Bulleted list |
| `/numbered` | Numbered list |
| `/todo` | Checklist |
| `/toggle` | Collapsible content |
| `/quote` | Quote block |
| `/callout` | Callout block |
| `/divider` | Horizontal divider |
| `/code` | Code block |
| `/table` | Table |
| `/image` | Upload or insert image |
| `/youtube` | Embed a video |
| `/link` | Add hyperlink |
| `/bookmark` | Link preview |
| `/equation` | Mathematical equation |
| `/columns` | Multi-column layout |
| `/file` | Attach a file |
| `/embed` | Embed supported external content |

**Acceptance criteria**
- The command menu appears when `/` is typed in an eligible editor location.
- Commands can be searched.
- Commands can be selected using the mouse or keyboard.
- Selecting a command inserts the corresponding content at the current cursor location.

### 6.5 Developer-focused blocks

#### Code blocks
Code blocks should support:
- Language selection.
- Syntax highlighting.
- Copy code.
- Line numbers.
- Code themes.
- Preserved indentation.
- Large code snippets.
- Editing.
- Full-width display.

Initial language support should include Java, JavaScript, TypeScript, Python, C, C++, HTML, CSS, SQL, JSON, XML, YAML, Bash, and additional languages as supported by the chosen library.

#### Collapsible code
Users should be able to hide and expand long code examples.

#### Callouts
Support callout styles:
- Information.
- Important.
- Warning.
- Success.
- Interview Tip.
- Remember.

### 6.6 Media and embeds

| Feature | Requirement |
|---|---|
| Image upload | Upload an image from the user's device. |
| Image resize | Resize an inserted image. |
| Image alignment | Left, center, or right. |
| Image caption | Add a caption. |
| Image gallery | Display multiple images together. |
| YouTube | Embed using a supported URL. |
| Bookmark | Generate a preview from a pasted URL. |
| PDF | Upload and attach a PDF. |
| File attachment | Attach a downloadable file. |

#### Media storage
- Images and PDFs should be stored in Backblaze B2.
- Document JSON should contain asset/object references, not raw uploaded files.
- YouTube content should use an embed URL.
- Media should load lazily where appropriate.

### 6.7 Tables and layout

Support:
- Editable tables.
- Adding and removing rows.
- Adding and removing columns.
- Basic cell formatting.
- Text, numbers, and links in cells.
- Multi-column document layouts.
- Toggle headings and lists.
- Expandable sections.
- Horizontal dividers.
- Nested content blocks.

**Out of scope initially:** advanced spreadsheet formulas.

### 6.8 Document customization

Users should be able to customize individual documents.

#### Customization options
- Page icon.
- Cover image.
- Page background.
- Text color.
- Font family.
- Font size.
- Reading width.
- Line spacing.
- Code theme.

#### Initial theme presets
| Theme | Appearance |
|---|---|
| Dark | ReCall dark theme |
| Light | Clean white |
| Midnight | Deep black |
| Sepia | Warm paper |
| Minimal | Distraction-free |
| Forest | Muted green |

Document customization should not break the consistency of ReCall’s overall interface.

### 6.9 Organization

Initial organization capabilities:
- Favorites.
- Categories.
- Tags.
- Archive.
- Duplicate.
- Rename.
- Delete.
- Move to category.
- Recently edited.
- Recently created.
- Breadcrumb navigation.

Folders and nested pages are planned for a later phase.

### 6.10 Autosave and editing controls

Users should not need to press a Save button.

#### Autosave flow
1. Detect document changes.
2. Wait approximately two seconds after the user stops typing.
3. Prepare and compress the updated content.
4. Upload content to Backblaze B2.
5. Update document metadata in Neon.
6. Show the save status.

#### Save states
- Saving…
- Saved.
- Offline.
- Save failed.
- Retrying…

#### Editing controls
- Undo and redo.
- Keyboard shortcuts.
- Paste formatting.
- Drag-and-drop blocks.
- Duplicate block.
- Delete block.
- Move block up/down.
- Copy and paste blocks.
- Multi-block selection.

### 6.11 Reading mode

Reading and editing should be separate modes.

The full-screen reading view should support:
- Fully formatted document content.
- Table of contents.
- Clickable heading navigation.
- Code blocks with copy buttons.
- Images and video embeds.
- Reading themes.
- Reading progress.
- Edit document.
- Share document (planned).
- Back to dashboard.

---

## 7. Later-stage capabilities

The following capabilities are not required for the first release but should be considered in the product roadmap:

| Feature | Description |
|---|---|
| Automatic table of contents | Generate navigation from H1, H2, and H3 headings. |
| Templates | Reusable layouts for Java notes, interview prep, system design, API docs, and project documentation. |
| Linked pages | Link related ReCall documents. |
| Backlinks | Show documents that reference the current document. |
| Block linking | Reference a specific block. |
| Comments | Discuss document content. |
| Page history | View and restore previous versions. |
| Markdown export | Export documents as Markdown. |
| PDF export | Export formatted documents as PDF. |
| Markdown import | Import existing Markdown notes. |
| Controlled sharing | Generate controlled share links. |
| Document lock | Prevent accidental edits. |
| Nested pages | Organize pages hierarchically. |

---

## 8. Technical requirements and constraints

### 8.1 Reuse the existing architecture

Do not introduce a second storage infrastructure. Reuse ReCall's existing authentication, APIs, storage services, compression utilities, and exception-handling conventions.

#### Frontend
- React 18.
- TypeScript.
- Vite.
- Tailwind CSS.
- TipTap / ProseMirror.
- Lucide icons.
- Prism or another suitable syntax-highlighting library.

#### Backend
- Spring Boot.
- Existing authentication.
- Existing S3-compatible storage service.
- Existing compression utility.
- Existing API and exception-handling conventions.

#### Database and storage
- Neon PostgreSQL stores document metadata.
- Backblaze B2 stores compressed document content and uploaded assets.

### 8.2 Content storage flow

**Editor → Structured JSON → UTF-8 → GZIP → Backblaze B2**

Neon should store document metadata, including:
- Document ID.
- Object key.
- Content size.
- Revision.
- Timestamps.
- Other required metadata.

### 8.3 Data integrity and reliability

Implement:
- Content hashing.
- Revision tracking.
- Safe object replacement.
- Debounced autosave.
- Duplicate upload prevention.
- Asset cleanup.
- Data integrity validation.

---

## 9. Delivery phases

### Phase 1 — Core Blog (MVP)

**Goal:** Deliver a usable writing and reading experience.

Scope:
- Blog navigation.
- Blog dashboard.
- New blank document.
- Optional title.
- Rich-text editor.
- Headings and text formatting.
- Numbered and bulleted lists.
- Slash commands for core blocks.
- Autosave.
- Compressed B2 storage.
- Full-screen reading mode.

### Phase 2 — Developer editor

Scope:
- Code blocks.
- Syntax highlighting.
- Copy code.
- Callouts.
- Quotes.
- Toggle blocks.
- Tables.
- Dividers.
- Keyboard shortcuts.

### Phase 3 — Media

Scope:
- Image upload.
- Image resizing.
- YouTube embeds.
- Bookmarks.
- PDF attachments.
- File attachments.

### Phase 4 — Organization

Scope:
- Favorites.
- Categories.
- Tags.
- Archive.
- Duplicate.
- Search.
- Nested pages.

### Phase 5 — Advanced capabilities

Scope:
- Table of contents.
- Comments.
- Version history.
- Linked pages.
- Backlinks.
- Markdown import/export.
- PDF export.
- Controlled sharing.
- Templates.

---

## 10. MVP acceptance criteria

The MVP is considered ready when:

1. Users can access Blog from ReCall navigation.
2. Users can view their documents in a dashboard.
3. Users can create a blank document without filling in metadata.
4. Users can type and apply basic formatting.
5. Users can create headings, bullets, and numbered lists.
6. Core slash commands can insert supported blocks.
7. Changes automatically save after approximately two seconds of inactivity.
8. Save status is visible to the user.
9. Document content is stored compressed in B2, with metadata in Neon.
10. Users can open a document in full-screen reading mode.
11. Users can return to the dashboard from the editor and reader.
12. The editor is responsive and usable on mobile devices.

---

## 11. Product decisions and defaults

| Decision | Default |
|---|---|
| Editor framework | TipTap / ProseMirror |
| Document structure | Structured JSON |
| Default theme | ReCall Dark |
| Title | Optional |
| Cover and icon | Optional |
| Autosave | Approximately 2-second debounce |
| Content storage | GZIP + Backblaze B2 |
| Metadata storage | Neon PostgreSQL |
| Organization | Categories and tags |
| Reading mode | Full-screen |
| Editing mode | Full-screen |
| Mobile support | Responsive editor |

---

## 12. UX principles

- **Start writing immediately:** Metadata should never block writing.
- **Keep the editor flexible:** Users should be able to mix text, lists, code, media, and other blocks.
- **Save automatically:** Avoid a manual save workflow.
- **Make long documents navigable:** Use headings and, in later phases, a table of contents.
- **Keep reading separate from editing:** Reading mode should be clean and focused.
- **Build incrementally:** Deliver the core experience before advanced collaboration and knowledge-linking features.

---

## 13. Risks and implementation notes

- A block-based editor is more complex than a standard rich-text input. Use TipTap/ProseMirror and custom extensions rather than building cursor management, selection, drag-and-drop, and block behavior from scratch.
- Autosave must handle failed uploads, retries, and data integrity without losing user edits.
- Document JSON and asset references must be validated and stored safely.
- Large code snippets and documents should remain performant.
- The editor should be responsive across desktop and mobile.

---

## 14. Summary

ReCall Blog should be a flexible, full-screen document editor and knowledge space that allows users to write freely, structure content with blocks, maintain developer-focused content, automatically save work, and read documents comfortably.

**The recommended approach is to launch Phase 1 as the MVP, make the core editor and storage reliable, and then expand in clearly defined phases.**
