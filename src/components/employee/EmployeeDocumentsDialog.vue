<template>
  <q-dialog
    v-model="dialogOpen"
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(3px)"
    @show="initializeGallery"
    @hide="resetTransientState"
  >
    <q-card
      class="documents-gallery-dialog column no-wrap no-shadow"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDropFiles"
    >
      <!-- Hidden native file input -->
      <input
        v-if="!readonly"
        ref="fileInputRef"
        type="file"
        :multiple="pickerAllowMultiple"
        accept=".pdf,.jpg,.jpeg,.png,image/jpeg,image/png,application/pdf"
        class="hidden-file-input"
        @change="onFileInputChange"
      />

      <!-- Drag & Drop Overlay (only active inside a Category or Folder) -->
      <transition name="fade">
        <div
          v-if="!readonly && isDraggingFiles && (activeFolder || activeCategory)"
          class="drop-overlay column items-center justify-center"
        >
          <div class="drop-overlay-box text-center">
            <q-icon name="cloud_upload" size="36px" color="primary" />
            <div class="drop-overlay-title q-mt-sm">
              {{
                activeFolder
                  ? `Drop files to add to "${activeFolder.name}"`
                  : `Drop files to upload to "${activeCategory.name}"`
              }}
            </div>
            <div class="drop-overlay-sub">JPG, PNG, or PDF · max 10 MB per file</div>
          </div>
        </div>
      </transition>

      <!-- Dialog Header -->
      <q-card-section class="dialog-header row items-center no-wrap">
        <div class="header-mark">
          <q-icon name="photo_library" size="20px" />
        </div>
        <div class="q-ml-md col overflow-hidden">
          <div class="row items-center q-gutter-x-sm no-wrap">
            <div class="dialog-title ellipsis">Employee Documents</div>
            <span v-if="categories.length" class="header-count-pill">
              {{ categories.length }}
              {{ categories.length === 1 ? 'Category' : 'Categories' }}
            </span>
          </div>
          <div class="dialog-subtitle ellipsis">
            {{ employeeName || 'Employee Record' }}
            <template v-if="effectiveControlNo">
              <span class="meta-dot">·</span>
              <span>Employee ID: {{ effectiveControlNo }}</span>
            </template>
            <span class="meta-dot">·</span>
            <span>{{ folders.length }} {{ folders.length === 1 ? 'folder' : 'folders' }}</span>
            <span class="meta-dot">·</span>
            <span>
              {{ documents.length }} {{ documents.length === 1 ? 'document' : 'documents' }}
            </span>
          </div>
        </div>

        <div class="row items-center q-gutter-x-sm no-wrap q-ml-md">
          <q-btn
            v-close-popup
            flat
            round
            dense
            icon="close"
            class="close-button q-ml-xs"
            aria-label="Close documents"
          />
        </div>
      </q-card-section>

      <q-separator color="grey-3" />

      <!-- Subheader / Navigation & Actions Toolbar -->
      <div class="gallery-toolbar row items-center justify-between q-gutter-y-xs">
        <!-- Left: Breadcrumb / Search Header -->
        <div class="row items-center no-wrap col-grow overflow-hidden q-pr-sm">
          <template v-if="activeFolder">
            <q-btn
              flat
              dense
              no-caps
              icon="arrow_back"
              label="All Documents"
              class="breadcrumb-back-btn"
              @click="closeAllViews"
            />
            <template v-if="activeCategory">
              <q-icon name="chevron_right" size="18px" class="text-grey-5 q-mx-xs" />
              <q-btn
                flat
                dense
                no-caps
                :label="activeCategory.name"
                class="breadcrumb-back-btn"
                @click="closeFolderToCategory"
              />
            </template>
            <q-icon name="chevron_right" size="18px" class="text-grey-5 q-mx-xs" />
            <div class="row items-center no-wrap overflow-hidden">
              <q-icon name="folder" size="18px" class="folder-accent-icon q-mr-xs" />
              <span class="active-folder-title ellipsis">{{ activeFolder.name }}</span>
              <q-btn
                v-if="!readonly"
                flat
                round
                dense
                size="sm"
                icon="drive_file_rename_outline"
                class="subtle-icon-btn q-ml-xs"
                aria-label="Rename folder"
                @click="openRenameFolder(activeFolder)"
              >
                <q-tooltip>Rename folder</q-tooltip>
              </q-btn>
              <!-- <span class="folder-count-chip q-ml-xs">
                {{ activeFolderDocuments.length }}
                {{ activeFolderDocuments.length === 1 ? 'item' : 'items' }}
              </span> -->
            </div>
          </template>

          <template v-else-if="activeCategory">
            <q-btn
              flat
              dense
              no-caps
              icon="arrow_back"
              label="All Documents"
              class="breadcrumb-back-btn"
              @click="closeAllViews"
            />
            <q-icon name="chevron_right" size="18px" class="text-grey-5 q-mx-xs" />
            <div class="row items-center no-wrap overflow-hidden">
              <q-icon
                :name="categoryIcon(activeCategory.key_name)"
                size="18px"
                class="folder-accent-icon q-mr-xs"
              />
              <span class="active-folder-title ellipsis">{{ activeCategory.name }}</span>
              <!-- <span class="folder-count-chip q-ml-xs">
                {{ activeCategoryDocuments.length }}
                {{ activeCategoryDocuments.length === 1 ? 'item' : 'items' }}
              </span> -->
            </div>
          </template>

          <template v-else>
            <q-input
              v-model="searchQuery"
              dense
              outlined
              clearable
              placeholder="Search folders or documents..."
              class="search-input"
            >
              <template #prepend>
                <q-icon name="search" size="18px" color="grey-6" />
              </template>
            </q-input>
          </template>
        </div>

        <!-- Right: Primary Actions -->
        <div class="row items-center q-gutter-x-sm no-wrap">
          <template v-if="activeFolder && !readonly">
            <q-btn
              outline
              dense
              no-caps
              icon="create_new_folder"
              label="New Folder"
              class="secondary-action-btn"
              @click="openCreateFolderDialog(selectedIds.length ? [...selectedIds] : [])"
            >
              <q-tooltip>Create another folder</q-tooltip>
            </q-btn>

            <q-btn
              unelevated
              dense
              no-caps
              icon="add_photo_alternate"
              label="Add Images"
              class="primary-action-btn"
              @click="triggerFilePicker('current-folder')"
            />

            <q-btn
              flat
              round
              dense
              icon="more_vert"
              class="subtle-icon-btn"
              aria-label="Folder options"
            >
              <q-menu auto-close anchor="bottom right" self="top right" class="clean-menu">
                <q-list dense style="min-width: 195px">
                  <q-item clickable @click="openRenameFolder(activeFolder)">
                    <q-item-section avatar>
                      <q-icon name="drive_file_rename_outline" size="18px" />
                    </q-item-section>
                    <q-item-section>Rename folder</q-item-section>
                  </q-item>
                  <q-item
                    clickable
                    :disable="!activeFolderDocuments.length"
                    @click="ungroupFolder(activeFolder)"
                  >
                    <q-item-section avatar>
                      <q-icon name="folder_off" size="18px" />
                    </q-item-section>
                    <q-item-section>Ungroup (keep images)</q-item-section>
                  </q-item>
                  <q-separator />
                  <q-item
                    clickable
                    class="text-negative"
                    @click="confirmDeleteFolder(activeFolder)"
                  >
                    <q-item-section avatar>
                      <q-icon name="delete_outline" size="18px" color="negative" />
                    </q-item-section>
                    <q-item-section>Delete folder</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>
          </template>

          <template v-else-if="activeCategory && !readonly">
            <q-btn
              outline
              dense
              no-caps
              icon="create_new_folder"
              label="New Folder"
              class="secondary-action-btn"
              @click="openCreateFolderDialog(selectedIds.length ? [...selectedIds] : [])"
            />
            <q-btn
              unelevated
              dense
              no-caps
              icon="upload"
              :label="`Add to ${activeCategory.name}`"
              class="primary-action-btn"
              @click="triggerFilePicker('auto')"
            />
          </template>

          <template v-else-if="!activeFolder && !activeCategory">
            <q-btn
              outline
              dense
              no-caps
              :label="`All Categories (${categories.length})`"
              class="all-categories-pill"
              @click="searchQuery = ''"
            />
          </template>
        </div>
      </div>

      <q-separator color="grey-3" />

      <!-- Main Gallery Scroll Body -->
      <q-card-section class="gallery-body col scroll relative-position">
        <q-inner-loading :showing="loading">
          <q-spinner color="primary" size="30px" />
        </q-inner-loading>

        <!-- VIEW 1: INSIDE AN OPEN FOLDER (DOCUMENT GROUP) -->
        <template v-if="activeFolder">
          <div v-if="activeFolderDocuments.length" class="section-block">
            <div class="section-header row items-center justify-between q-mb-sm">
              <div class="section-eyebrow">
                FOLDER CONTENTS · {{ formatSize(folderTotalSize(activeFolder.id)) }}
              </div>
              <q-btn
                v-if="!readonly"
                flat
                dense
                no-caps
                size="sm"
                :label="
                  allVisibleSelected ? 'Deselect all' : `Select (${activeFolderDocuments.length})`
                "
                class="select-toggle-btn"
                @click="toggleSelectAllVisible"
              />
            </div>

            <div class="images-grid">
              <div
                v-for="(doc, index) in activeFolderDocuments"
                :key="doc.id"
                class="image-card"
                :class="{ 'is-selected': selectedIds.includes(doc.id) }"
              >
                <div class="image-frame" @click="openLightbox(activeFolderDocuments, index)">
                  <img
                    v-if="isImageDoc(doc)"
                    :src="doc.url"
                    :alt="doc.document_name"
                    loading="lazy"
                  />
                  <div v-else class="file-fallback column items-center justify-center">
                    <q-icon name="picture_as_pdf" size="36px" color="negative" />
                    <span class="file-fallback-ext">PDF Document</span>
                  </div>

                  <!-- Selection Checkbox -->
                  <button
                    v-if="!readonly"
                    type="button"
                    class="card-check"
                    :class="{ checked: selectedIds.includes(doc.id) }"
                    :aria-label="`Select ${doc.document_name}`"
                    @click.stop="toggleSelect(doc.id)"
                  >
                    <q-icon
                      :name="selectedIds.includes(doc.id) ? 'check_box' : 'check_box_outline_blank'"
                      size="18px"
                    />
                  </button>

                  <!-- Top-right quick actions -->
                  <div v-if="!readonly" class="card-hover-actions row items-center no-wrap" @click.stop>
                    <button
                      type="button"
                      class="hover-icon-btn"
                      aria-label="Rename document"
                      @click="openRenameDocument(doc)"
                    >
                      <q-icon name="drive_file_rename_outline" size="16px" />
                      <q-tooltip>Rename</q-tooltip>
                    </button>
                    <button type="button" class="hover-icon-btn" aria-label="More actions">
                      <q-icon name="more_horiz" size="16px" />
                      <q-menu auto-close anchor="bottom right" self="top right" class="clean-menu">
                        <q-list dense style="min-width: 205px">
                          <q-item clickable @click="openLightbox(activeFolderDocuments, index)">
                            <q-item-section avatar>
                              <q-icon name="open_in_full" size="17px" />
                            </q-item-section>
                            <q-item-section>View document</q-item-section>
                          </q-item>
                          <q-item clickable @click="openRenameDocument(doc)">
                            <q-item-section avatar>
                              <q-icon name="drive_file_rename_outline" size="17px" />
                            </q-item-section>
                            <q-item-section>Rename</q-item-section>
                          </q-item>
                          <q-item
                            v-if="categories.length"
                            clickable
                            @click="openMoveCategoryDialog([doc.id])"
                          >
                            <q-item-section avatar>
                              <q-icon name="label_outline" size="17px" />
                            </q-item-section>
                            <q-item-section>Move to category...</q-item-section>
                          </q-item>
                          <q-item clickable @click="openCreateFolderDialog([doc.id])">
                            <q-item-section avatar>
                              <q-icon name="create_new_folder" size="17px" />
                            </q-item-section>
                            <q-item-section>Move to new folder...</q-item-section>
                          </q-item>
                          <q-item
                            v-if="otherFoldersForActive.length"
                            clickable
                            @click="openMoveDialog([doc.id])"
                          >
                            <q-item-section avatar>
                              <q-icon name="drive_file_move_outline" size="17px" />
                            </q-item-section>
                            <q-item-section>Move to another folder...</q-item-section>
                          </q-item>
                          <q-item clickable @click="removeDocumentsFromFolder([doc.id])">
                            <q-item-section avatar>
                              <q-icon name="reply" size="17px" />
                            </q-item-section>
                            <q-item-section>Remove from folder</q-item-section>
                          </q-item>
                          <q-separator />
                          <q-item
                            clickable
                            class="text-negative"
                            @click="confirmDeleteDocuments([doc.id])"
                          >
                            <q-item-section avatar>
                              <q-icon name="delete_outline" size="17px" color="negative" />
                            </q-item-section>
                            <q-item-section>Delete permanently</q-item-section>
                          </q-item>
                        </q-list>
                      </q-menu>
                    </button>
                  </div>
                </div>

                <div class="image-meta">
                  <div
                    class="image-title ellipsis"
                    :title="doc.document_name"
                    @dblclick="!readonly && openRenameDocument(doc)"
                  >
                    {{ doc.document_name }}
                  </div>
                  <div class="image-sub ellipsis">
                    {{ categoryLabel(doc.document_category_id) }} · {{ formatSize(doc.size) }}
                    <template v-if="doc.uploaded_at"> · {{ doc.uploaded_at }}</template>
                  </div>
                </div>
              </div>

              <!-- Quick Add Tile Inside Folder -->
              <button
                v-if="!readonly"
                type="button"
                class="add-image-tile column items-center justify-center"
                @click="triggerFilePicker('current-folder')"
              >
                <div class="add-tile-circle">
                  <q-icon name="add_photo_alternate" size="22px" />
                </div>
                <div class="add-tile-label q-mt-sm">Add Images</div>
                <div class="add-tile-sub">Single or multiple</div>
              </button>
            </div>
          </div>

          <!-- Empty Folder State -->
          <div v-else class="empty-state text-center">
            <div class="empty-icon">
              <q-icon name="collections" size="26px" />
            </div>
            <div class="empty-title">This folder is empty</div>
            <div class="empty-copy">
              {{
                readonly
                  ? `No documents found inside “${activeFolder.name}”.`
                  : `Use the buttons above or drag and drop files here to add into “${activeFolder.name}”.`
              }}
            </div>
          </div>
        </template>

        <!-- VIEW 2: INSIDE AN OPEN CATEGORY -->
        <template v-else-if="activeCategory">
          <template v-if="activeCategoryFolders.length || activeCategoryRootDocuments.length">
            <!-- Folders inside this Category -->
            <div v-if="activeCategoryFolders.length" class="section-block q-mb-lg">
              <div class="section-header row items-center justify-between q-mb-sm">
                <div class="section-eyebrow">FOLDERS ({{ activeCategoryFolders.length }})</div>
              </div>

              <div class="folders-grid">
                <div
                  v-for="folder in activeCategoryFolders"
                  :key="folder.id"
                  class="folder-card"
                  @click="openFolder(folder.id, activeCategory.id)"
                >
                  <div
                    class="folder-collage"
                    :class="`collage-count-${Math.min(categoryFolderPreviewDocs(folder.id, activeCategory.id).length, 4)}`"
                  >
                    <template v-if="categoryFolderPreviewDocs(folder.id, activeCategory.id).length">
                      <div
                        v-for="previewDoc in categoryFolderPreviewDocs(
                          folder.id,
                          activeCategory.id,
                        )"
                        :key="previewDoc.id"
                        class="collage-cell"
                      >
                        <img
                          v-if="isImageDoc(previewDoc) && !failedImageIds.has(previewDoc.id)"
                          :src="previewDoc.url"
                          :alt="previewDoc.document_name"
                          loading="lazy"
                          @error="markImageFailed(previewDoc.id)"
                        />
                        <div
                          v-else-if="isImageDoc(previewDoc)"
                          class="collage-doc-fallback column items-center justify-center"
                        >
                          <q-icon name="image" size="22px" color="grey-5" />
                        </div>
                        <div v-else class="collage-pdf-preview column items-center justify-center">
                          <q-icon name="picture_as_pdf" size="22px" color="negative" />
                          <span class="collage-pdf-label">PDF</span>
                        </div>
                      </div>
                    </template>
                    <div v-else class="collage-empty column items-center justify-center">
                      <q-icon name="folder_open" size="24px" />
                      <span>Empty folder</span>
                    </div>
                  </div>

                  <div class="folder-footer row items-center no-wrap">
                    <div class="folder-badge-icon">
                      <q-icon name="folder" size="18px" />
                    </div>
                    <div class="col overflow-hidden q-ml-sm">
                      <div class="folder-name ellipsis" :title="folder.name">
                        {{ folder.name }}
                      </div>
                      <div class="folder-meta">
                        {{ categoryFolderDocs(folder.id, activeCategory.id).length }}
                        {{
                          categoryFolderDocs(folder.id, activeCategory.id).length === 1
                            ? 'file'
                            : 'files'
                        }}
                        <span class="meta-dot">·</span>
                        {{ formatSize(categoryFolderTotalSize(folder.id, activeCategory.id)) }}
                      </div>
                    </div>

                    <q-btn
                      v-if="!readonly"
                      flat
                      round
                      dense
                      size="sm"
                      icon="more_vert"
                      class="subtle-icon-btn"
                      aria-label="Folder menu"
                      @click.stop
                    >
                      <q-menu auto-close anchor="bottom right" self="top right" class="clean-menu">
                        <q-list dense style="min-width: 195px">
                          <q-item clickable @click="openFolder(folder.id, activeCategory.id)">
                            <q-item-section avatar>
                              <q-icon name="folder_open" size="17px" />
                            </q-item-section>
                            <q-item-section>Open folder</q-item-section>
                          </q-item>
                          <q-item clickable @click="addImagesDirectlyToFolder(folder.id)">
                            <q-item-section avatar>
                              <q-icon name="add_photo_alternate" size="17px" />
                            </q-item-section>
                            <q-item-section>Add files...</q-item-section>
                          </q-item>
                          <q-item clickable @click="openRenameFolder(folder)">
                            <q-item-section avatar>
                              <q-icon name="drive_file_rename_outline" size="17px" />
                            </q-item-section>
                            <q-item-section>Rename folder</q-item-section>
                          </q-item>
                          <q-item
                            clickable
                            :disable="!folderDocs(folder.id).length"
                            @click="ungroupFolder(folder)"
                          >
                            <q-item-section avatar>
                              <q-icon name="folder_off" size="17px" />
                            </q-item-section>
                            <q-item-section>Ungroup (keep files)</q-item-section>
                          </q-item>
                          <q-separator />
                          <q-item
                            clickable
                            class="text-negative"
                            @click="confirmDeleteFolder(folder)"
                          >
                            <q-item-section avatar>
                              <q-icon name="delete_outline" size="17px" color="negative" />
                            </q-item-section>
                            <q-item-section>Delete folder</q-item-section>
                          </q-item>
                        </q-list>
                      </q-menu>
                    </q-btn>
                  </div>
                </div>
              </div>
            </div>

            <!-- Individual / Ungrouped Documents inside this Category -->
            <div class="section-block">
              <div class="section-header row items-center justify-between q-mb-sm">
                <div class="section-eyebrow">
                  DOCUMENTS ({{ activeCategoryRootDocuments.length }})
                  <span v-if="activeCategoryRootDocuments.length" class="meta-dot">·</span>
                  <span v-if="activeCategoryRootDocuments.length">
                    {{ formatSize(docsTotalSize(activeCategoryRootDocuments)) }}
                  </span>
                </div>
                <q-btn
                  v-if="!readonly && activeCategoryRootDocuments.length"
                  flat
                  dense
                  no-caps
                  size="sm"
                  :label="
                    allVisibleSelected
                      ? 'Deselect all'
                      : `Select (${activeCategoryRootDocuments.length})`
                  "
                  class="select-toggle-btn"
                  @click="toggleSelectAllVisible"
                />
              </div>

              <div class="images-grid">
                <div
                  v-for="(doc, index) in activeCategoryRootDocuments"
                  :key="doc.id"
                  class="image-card"
                  :class="{ 'is-selected': selectedIds.includes(doc.id) }"
                >
                  <div
                    class="image-frame"
                    @click="openLightbox(activeCategoryRootDocuments, index)"
                  >
                    <img
                      v-if="isImageDoc(doc)"
                      :src="doc.url"
                      :alt="doc.document_name"
                      loading="lazy"
                    />
                    <div v-else class="file-fallback column items-center justify-center">
                      <q-icon name="picture_as_pdf" size="36px" color="negative" />
                      <span class="file-fallback-ext">PDF Document</span>
                    </div>

                    <!-- Selection Checkbox -->
                    <button
                      v-if="!readonly"
                      type="button"
                      class="card-check"
                      :class="{ checked: selectedIds.includes(doc.id) }"
                      :aria-label="`Select ${doc.document_name}`"
                      @click.stop="toggleSelect(doc.id)"
                    >
                      <q-icon
                        :name="
                          selectedIds.includes(doc.id) ? 'check_box' : 'check_box_outline_blank'
                        "
                        size="18px"
                      />
                    </button>

                    <!-- Top-right quick actions -->
                    <div v-if="!readonly" class="card-hover-actions row items-center no-wrap" @click.stop>
                      <button
                        type="button"
                        class="hover-icon-btn"
                        aria-label="Rename document"
                        @click="openRenameDocument(doc)"
                      >
                        <q-icon name="drive_file_rename_outline" size="16px" />
                        <q-tooltip>Rename</q-tooltip>
                      </button>
                      <button type="button" class="hover-icon-btn" aria-label="More actions">
                        <q-icon name="more_horiz" size="16px" />
                        <q-menu
                          auto-close
                          anchor="bottom right"
                          self="top right"
                          class="clean-menu"
                        >
                          <q-list dense style="min-width: 205px">
                            <q-item
                              clickable
                              @click="openLightbox(activeCategoryRootDocuments, index)"
                            >
                              <q-item-section avatar>
                                <q-icon name="open_in_full" size="17px" />
                              </q-item-section>
                              <q-item-section>View document</q-item-section>
                            </q-item>
                            <q-item clickable @click="openRenameDocument(doc)">
                              <q-item-section avatar>
                                <q-icon name="drive_file_rename_outline" size="17px" />
                              </q-item-section>
                              <q-item-section>Rename</q-item-section>
                            </q-item>
                            <q-item
                              v-if="categories.length > 1"
                              clickable
                              @click="openMoveCategoryDialog([doc.id])"
                            >
                              <q-item-section avatar>
                                <q-icon name="label_outline" size="17px" />
                              </q-item-section>
                              <q-item-section>Move to category...</q-item-section>
                            </q-item>
                            <q-item clickable @click="openCreateFolderDialog([doc.id])">
                              <q-item-section avatar>
                                <q-icon name="create_new_folder" size="17px" />
                              </q-item-section>
                              <q-item-section>Group into new folder...</q-item-section>
                            </q-item>
                            <q-item
                              v-if="activeCategoryFolders.length"
                              clickable
                              @click="openMoveDialog([doc.id])"
                            >
                              <q-item-section avatar>
                                <q-icon name="drive_file_move_outline" size="17px" />
                              </q-item-section>
                              <q-item-section>Move to folder...</q-item-section>
                            </q-item>
                            <q-separator />
                            <q-item
                              clickable
                              class="text-negative"
                              @click="confirmDeleteDocuments([doc.id])"
                            >
                              <q-item-section avatar>
                                <q-icon name="delete_outline" size="17px" color="negative" />
                              </q-item-section>
                              <q-item-section>Delete permanently</q-item-section>
                            </q-item>
                          </q-list>
                        </q-menu>
                      </button>
                    </div>
                  </div>

                  <div class="image-meta">
                    <div
                      class="image-title ellipsis"
                      :title="doc.document_name"
                      @dblclick="!readonly && openRenameDocument(doc)"
                    >
                      {{ doc.document_name }}
                    </div>
                    <div class="image-sub ellipsis">
                      {{ formatSize(doc.size) }}
                      <template v-if="doc.uploaded_at"> · {{ doc.uploaded_at }}</template>
                    </div>
                  </div>
                </div>

                <!-- Quick Add Tile Inside Category -->
                <button
                  v-if="!readonly"
                  type="button"
                  class="add-image-tile column items-center justify-center"
                  @click="triggerFilePicker('auto')"
                >
                  <div class="add-tile-circle">
                    <q-icon name="add_photo_alternate" size="22px" />
                  </div>
                  <div class="add-tile-label q-mt-sm">Add Files</div>
                  <div class="add-tile-sub">Into {{ activeCategory.name }}</div>
                </button>
              </div>
            </div>
          </template>

          <!-- Empty Category State -->
          <div v-else class="empty-state text-center">
            <div class="empty-icon">
              <q-icon :name="categoryIcon(activeCategory.key_name)" size="26px" />
            </div>
            <div class="empty-title">No files in {{ activeCategory.name }}</div>
            <div class="empty-copy">
              {{
                readonly
                  ? `No documents uploaded under “${activeCategory.name}”.`
                  : `Use the buttons above or drag and drop files here to upload into “${activeCategory.name}”.`
              }}
            </div>
          </div>
        </template>

        <!-- VIEW 3: ROOT GALLERY (CATEGORIES + SEARCH RESULTS) -->
        <template v-else>
          <template
            v-if="
              filteredCategories.length ||
              (normalizedQuery && (filteredFolders.length || filteredRootDocuments.length))
            "
          >
            <!-- Categories Section -->
            <div v-if="filteredCategories.length" class="section-block q-mb-lg">
              <div class="section-header row items-center justify-between q-mb-sm">
                <div class="section-eyebrow">CATEGORIES ({{ filteredCategories.length }})</div>
              </div>

              <div class="categories-grid">
                <div
                  v-for="category in filteredCategories"
                  :key="category.id"
                  class="folder-card category-card"
                  @click="openCategory(category.id)"
                >
                  <div
                    class="folder-collage category-collage"
                    :class="`collage-count-${Math.min(categoryPreviewDocs(category.id).length, 4)}`"
                  >
                    <template v-if="categoryPreviewDocs(category.id).length">
                      <div
                        v-for="previewDoc in categoryPreviewDocs(category.id)"
                        :key="previewDoc.id"
                        class="collage-cell"
                      >
                        <img
                          v-if="isImageDoc(previewDoc) && !failedImageIds.has(previewDoc.id)"
                          :src="previewDoc.url"
                          :alt="previewDoc.document_name"
                          loading="lazy"
                          @error="markImageFailed(previewDoc.id)"
                        />
                        <div
                          v-else-if="isImageDoc(previewDoc)"
                          class="collage-doc-fallback column items-center justify-center"
                        >
                          <q-icon name="image" size="24px" color="grey-5" />
                        </div>
                        <div v-else class="collage-pdf-preview column items-center justify-center">
                          <q-icon name="picture_as_pdf" size="26px" color="negative" />
                          <span class="collage-pdf-label">PDF</span>
                        </div>
                      </div>
                    </template>
                    <div v-else class="collage-empty column items-center justify-center">
                      <div class="collage-empty-circle">
                        <q-icon :name="categoryIcon(category.key_name)" size="24px" />
                      </div>
                      <span>No documents yet</span>
                    </div>
                  </div>

                  <div class="folder-footer row items-center no-wrap">
                    <div
                      class="category-solid-badge"
                      :class="`cat-badge-${categoryTone(category.key_name)}`"
                    >
                      <q-icon :name="categoryIcon(category.key_name)" size="18px" />
                    </div>
                    <div class="col overflow-hidden q-ml-sm">
                      <div class="folder-name ellipsis" :title="category.name">
                        {{ category.name }}
                      </div>
                      <div class="folder-meta">
                        {{ categoryCount(category.id) }}
                        {{ categoryCount(category.id) === 1 ? 'file' : 'files' }}
                        <span class="meta-dot">·</span>
                        {{ formatSize(categoryTotalSize(category.id)) }}
                      </div>
                    </div>

                    <q-icon name="chevron_right" size="18px" class="category-chevron" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Matching Folders (only visible on Root during Search) -->
            <div v-if="normalizedQuery && filteredFolders.length" class="section-block q-mb-lg">
              <div class="section-header row items-center justify-between q-mb-sm">
                <div class="section-eyebrow">FOLDERS ({{ filteredFolders.length }})</div>
              </div>

              <div class="folders-grid">
                <div
                  v-for="folder in filteredFolders"
                  :key="folder.id"
                  class="folder-card"
                  @click="openFolder(folder.id)"
                >
                  <!-- 2x2 Thumbnail Collage Preview -->
                  <div class="folder-collage">
                    <template v-if="folderPreviewDocs(folder.id).length">
                      <div
                        v-for="slot in 4"
                        :key="slot"
                        class="collage-cell"
                        :class="{ 'empty-cell': !folderPreviewDocs(folder.id)[slot - 1] }"
                      >
                        <img
                          v-if="
                            folderPreviewDocs(folder.id)[slot - 1] &&
                            isImageDoc(folderPreviewDocs(folder.id)[slot - 1]) &&
                            !failedImageIds.has(folderPreviewDocs(folder.id)[slot - 1].id)
                          "
                          :src="folderPreviewDocs(folder.id)[slot - 1].url"
                          :alt="folderPreviewDocs(folder.id)[slot - 1].document_name"
                          loading="lazy"
                          @error="markImageFailed(folderPreviewDocs(folder.id)[slot - 1].id)"
                        />
                        <q-icon
                          v-else-if="folderPreviewDocs(folder.id)[slot - 1]"
                          :name="
                            isImageDoc(folderPreviewDocs(folder.id)[slot - 1])
                              ? 'image'
                              : 'picture_as_pdf'
                          "
                          size="20px"
                          :color="
                            isImageDoc(folderPreviewDocs(folder.id)[slot - 1])
                              ? 'grey-5'
                              : 'negative'
                          "
                        />
                      </div>
                    </template>
                    <div v-else class="collage-empty column items-center justify-center">
                      <q-icon name="folder_open" size="26px" />
                      <span>Empty folder</span>
                    </div>
                  </div>

                  <!-- Folder Info Footer -->
                  <div class="folder-footer row items-center no-wrap">
                    <div class="folder-badge-icon">
                      <q-icon name="folder" size="18px" />
                    </div>
                    <div class="col overflow-hidden q-ml-sm">
                      <div class="folder-name ellipsis" :title="folder.name">
                        {{ folder.name }}
                      </div>
                      <div class="folder-meta">
                        {{ folderDocs(folder.id).length }}
                        {{ folderDocs(folder.id).length === 1 ? 'image' : 'images' }}
                        <span class="meta-dot">·</span>
                        {{ formatSize(folderTotalSize(folder.id)) }}
                      </div>
                    </div>

                    <q-btn
                      v-if="!readonly"
                      flat
                      round
                      dense
                      size="sm"
                      icon="more_vert"
                      class="subtle-icon-btn"
                      aria-label="Folder menu"
                      @click.stop
                    >
                      <q-menu auto-close anchor="bottom right" self="top right" class="clean-menu">
                        <q-list dense style="min-width: 195px">
                          <q-item clickable @click="openFolder(folder.id)">
                            <q-item-section avatar>
                              <q-icon name="folder_open" size="17px" />
                            </q-item-section>
                            <q-item-section>Open folder</q-item-section>
                          </q-item>
                          <q-item clickable @click="addImagesDirectlyToFolder(folder.id)">
                            <q-item-section avatar>
                              <q-icon name="add_photo_alternate" size="17px" />
                            </q-item-section>
                            <q-item-section>Add images...</q-item-section>
                          </q-item>
                          <q-item clickable @click="openRenameFolder(folder)">
                            <q-item-section avatar>
                              <q-icon name="drive_file_rename_outline" size="17px" />
                            </q-item-section>
                            <q-item-section>Rename folder</q-item-section>
                          </q-item>
                          <q-item
                            clickable
                            :disable="!folderDocs(folder.id).length"
                            @click="ungroupFolder(folder)"
                          >
                            <q-item-section avatar>
                              <q-icon name="folder_off" size="17px" />
                            </q-item-section>
                            <q-item-section>Ungroup (keep images)</q-item-section>
                          </q-item>
                          <q-separator />
                          <q-item
                            clickable
                            class="text-negative"
                            @click="confirmDeleteFolder(folder)"
                          >
                            <q-item-section avatar>
                              <q-icon name="delete_outline" size="17px" color="negative" />
                            </q-item-section>
                            <q-item-section>Delete folder</q-item-section>
                          </q-item>
                        </q-list>
                      </q-menu>
                    </q-btn>
                  </div>
                </div>
              </div>
            </div>

            <!-- Matching Documents (only visible on Root during Search) -->
            <div v-if="normalizedQuery && filteredRootDocuments.length" class="section-block">
              <div class="section-header row items-center justify-between q-mb-sm">
                <div class="section-eyebrow">
                  INDIVIDUAL DOCUMENTS ({{ filteredRootDocuments.length }})
                </div>
                <q-btn
                  v-if="!readonly"
                  flat
                  dense
                  no-caps
                  size="sm"
                  :label="allVisibleSelected ? 'Deselect all' : 'Select to group'"
                  class="select-toggle-btn"
                  @click="toggleSelectAllVisible"
                />
              </div>

              <div class="images-grid">
                <div
                  v-for="(doc, index) in filteredRootDocuments"
                  :key="doc.id"
                  class="image-card"
                  :class="{ 'is-selected': selectedIds.includes(doc.id) }"
                >
                  <div class="image-frame" @click="openLightbox(filteredRootDocuments, index)">
                    <img
                      v-if="isImageDoc(doc)"
                      :src="doc.url"
                      :alt="doc.document_name"
                      loading="lazy"
                    />
                    <div v-else class="file-fallback column items-center justify-center">
                      <q-icon name="picture_as_pdf" size="36px" color="negative" />
                      <span class="file-fallback-ext">PDF Document</span>
                    </div>

                    <!-- Selection Checkbox -->
                    <button
                      v-if="!readonly"
                      type="button"
                      class="card-check"
                      :class="{ checked: selectedIds.includes(doc.id) }"
                      :aria-label="`Select ${doc.document_name}`"
                      @click.stop="toggleSelect(doc.id)"
                    >
                      <q-icon
                        :name="
                          selectedIds.includes(doc.id) ? 'check_box' : 'check_box_outline_blank'
                        "
                        size="18px"
                      />
                    </button>

                    <!-- Hover Quick Actions -->
                    <div v-if="!readonly" class="card-hover-actions row items-center no-wrap" @click.stop>
                      <button
                        type="button"
                        class="hover-icon-btn"
                        aria-label="Rename document"
                        @click="openRenameDocument(doc)"
                      >
                        <q-icon name="drive_file_rename_outline" size="16px" />
                        <q-tooltip>Rename</q-tooltip>
                      </button>
                      <button type="button" class="hover-icon-btn" aria-label="More actions">
                        <q-icon name="more_horiz" size="16px" />
                        <q-menu
                          auto-close
                          anchor="bottom right"
                          self="top right"
                          class="clean-menu"
                        >
                          <q-list dense style="min-width: 205px">
                            <q-item clickable @click="openLightbox(filteredRootDocuments, index)">
                              <q-item-section avatar>
                                <q-icon name="open_in_full" size="17px" />
                              </q-item-section>
                              <q-item-section>View document</q-item-section>
                            </q-item>
                            <q-item clickable @click="openRenameDocument(doc)">
                              <q-item-section avatar>
                                <q-icon name="drive_file_rename_outline" size="17px" />
                              </q-item-section>
                              <q-item-section>Rename</q-item-section>
                            </q-item>
                            <q-item
                              v-if="categories.length"
                              clickable
                              @click="openMoveCategoryDialog([doc.id])"
                            >
                              <q-item-section avatar>
                                <q-icon name="label_outline" size="17px" />
                              </q-item-section>
                              <q-item-section>Move to category...</q-item-section>
                            </q-item>
                            <q-item clickable @click="openCreateFolderDialog([doc.id])">
                              <q-item-section avatar>
                                <q-icon name="create_new_folder" size="17px" />
                              </q-item-section>
                              <q-item-section>Group into new folder...</q-item-section>
                            </q-item>
                            <q-item
                              v-if="folders.length"
                              clickable
                              @click="openMoveDialog([doc.id])"
                            >
                              <q-item-section avatar>
                                <q-icon name="drive_file_move_outline" size="17px" />
                              </q-item-section>
                              <q-item-section>Move to folder...</q-item-section>
                            </q-item>
                            <q-separator />
                            <q-item
                              clickable
                              class="text-negative"
                              @click="confirmDeleteDocuments([doc.id])"
                            >
                              <q-item-section avatar>
                                <q-icon name="delete_outline" size="17px" color="negative" />
                              </q-item-section>
                              <q-item-section>Delete</q-item-section>
                            </q-item>
                          </q-list>
                        </q-menu>
                      </button>
                    </div>
                  </div>

                  <div class="image-meta">
                    <div
                      class="image-title ellipsis"
                      :title="doc.document_name"
                      @dblclick="!readonly && openRenameDocument(doc)"
                    >
                      {{ doc.document_name }}
                    </div>
                    <div class="image-sub ellipsis">
                      {{ categoryLabel(doc.document_category_id) }} · {{ formatSize(doc.size) }}
                      <template v-if="doc.uploaded_at"> · {{ doc.uploaded_at }}</template>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>

          <!-- Empty Gallery / No Search Match -->
          <div v-else-if="!loading" class="empty-state text-center">
            <div class="empty-icon">
              <q-icon :name="searchQuery ? 'search_off' : 'photo_library'" size="28px" />
            </div>
            <div class="empty-title">
              {{ searchQuery ? 'No matching documents' : 'No employee documents yet' }}
            </div>
            <div class="empty-copy">
              {{
                searchQuery
                  ? 'Try a different category, folder, or document keyword.'
                  : readonly
                    ? 'No uploaded documents found for this employee.'
                    : 'Open a category or drag and drop files here to get started.'
              }}
            </div>
          </div>
        </template>
      </q-card-section>

      <!-- Contextual Selection Action Bar (Group / Move / Remove / Delete) -->
      <transition name="slide-up">
        <div v-if="!readonly && selectedIds.length" class="selection-bar row items-center justify-between">
          <div class="row items-center q-gutter-x-sm">
            <span class="selection-count">{{ selectedIds.length }} selected</span>
            <q-btn
              flat
              dense
              no-caps
              size="sm"
              label="Clear"
              class="text-grey-7"
              @click="selectedIds = []"
            />
          </div>

          <div class="row items-center q-gutter-x-xs">
            <q-btn
              unelevated
              dense
              no-caps
              icon="create_new_folder"
              label="Group into Folder"
              class="selection-primary-btn"
              @click="openCreateFolderDialog([...selectedIds])"
            />

            <q-btn
              v-if="availableMoveFolders.length"
              outline
              dense
              no-caps
              icon="drive_file_move_outline"
              label="Move to Folder"
              class="secondary-action-btn"
              @click="openMoveDialog([...selectedIds])"
            />

            <q-btn
              v-if="categories.length"
              outline
              dense
              no-caps
              icon="label_outline"
              label="Move Category"
              class="secondary-action-btn"
              @click="openMoveCategoryDialog([...selectedIds])"
            />

            <q-btn
              v-if="activeFolder"
              outline
              dense
              no-caps
              icon="reply"
              label="Remove from Folder"
              class="secondary-action-btn"
              @click="removeDocumentsFromFolder([...selectedIds])"
            />

            <q-btn
              flat
              dense
              no-caps
              color="negative"
              icon="delete_outline"
              label="Delete"
              @click="confirmDeleteDocuments([...selectedIds])"
            />
          </div>
        </div>
      </transition>
    </q-card>

    <!-- Upload Review Modal -->
    <q-dialog v-model="uploadModalOpen" :persistent="uploading" @hide="onUploadModalHide">
      <q-card class="upload-modal column no-wrap no-shadow">
        <q-card-section class="upload-modal-header row items-center no-wrap">
          <div class="upload-modal-mark">
            <q-icon name="cloud_upload" size="20px" />
          </div>
          <div class="col overflow-hidden q-ml-sm q-pl-xs">
            <div class="row items-center q-gutter-x-sm no-wrap">
              <div class="upload-modal-title ellipsis">
                {{
                  targetUploadFolder
                    ? `Add to "${targetUploadFolder.name}"`
                    : `Upload to ${categoryLabel(stagedCategoryId || activeCategoryId)}`
                }}
              </div>
              <span class="staging-badge">
                {{ stagedFiles.length }} {{ stagedFiles.length === 1 ? 'file' : 'files' }}
              </span>
            </div>
            <div class="upload-modal-sub ellipsis">
              Review document titles and destination before saving
            </div>
          </div>
          <q-btn
            flat
            round
            dense
            icon="close"
            class="close-button"
            :disable="uploading"
            aria-label="Cancel upload"
            @click="clearStagedFiles"
          />
        </q-card-section>

        <q-separator color="grey-3" />

        <!-- Destination Banner (only shown when uploading directly into a folder) -->
        <template v-if="targetUploadFolder">
          <q-card-section class="upload-modal-options">
            <div class="upload-target-banner row items-center justify-between no-wrap">
              <div class="row items-center no-wrap overflow-hidden q-gutter-x-xs">
                <q-icon name="folder" size="18px" class="folder-accent-icon" />
                <span class="text-caption text-grey-7">Saving inside:</span>
                <span class="text-caption text-weight-semibold text-grey-9 ellipsis">
                  {{ categoryLabel(stagedCategoryId) }} › {{ targetUploadFolder.name }}
                </span>
              </div>
              <span class="target-pill">
                {{ activeFolder ? 'Current Folder' : 'Selected Folder' }}
              </span>
            </div>
          </q-card-section>

          <q-separator color="grey-3" />
        </template>

        <!-- Staged File Rows -->
        <q-card-section class="upload-modal-list col scroll">
          <div class="column q-gutter-y-sm">
            <div
              v-for="item in stagedFiles"
              :key="item.tempId"
              class="upload-file-row row items-center no-wrap q-gutter-x-sm"
            >
              <div class="upload-file-thumb">
                <img v-if="item.isImage" :src="item.previewUrl" :alt="item.title" />
                <div v-else class="pdf-thumb column items-center justify-center">
                  <q-icon name="picture_as_pdf" size="22px" color="negative" />
                </div>
              </div>

              <div class="col overflow-hidden">
                <q-input
                  v-model="item.title"
                  dense
                  outlined
                  hide-bottom-space
                  placeholder="Document name"
                  class="bg-white upload-name-field"
                />
                <div class="upload-file-meta ellipsis">
                  {{ item.originalName }} · {{ formatSize(item.size) }}
                </div>
              </div>

              <q-btn
                flat
                round
                dense
                size="sm"
                icon="close"
                color="grey-6"
                :disable="uploading"
                aria-label="Remove file"
                @click="removeStagedFile(item.tempId)"
              />
            </div>

            <button
              type="button"
              class="upload-add-more-row row items-center justify-center q-gutter-x-xs"
              :disabled="uploading"
              @click="triggerFilePicker('append')"
            >
              <q-icon name="add" size="18px" />
              <span>Add more files</span>
            </button>
          </div>
        </q-card-section>

        <q-separator color="grey-3" />

        <q-card-actions align="right" class="upload-modal-footer">
          <q-btn
            flat
            dense
            no-caps
            label="Cancel"
            class="text-grey-7 q-px-sm"
            :disable="uploading"
            @click="clearStagedFiles"
          />
          <q-btn
            unelevated
            dense
            no-caps
            :loading="uploading"
            icon="cloud_upload"
            :label="commitUploadButtonLabel"
            class="primary-action-btn q-px-md"
            @click="commitStagedUpload"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Rename Dialog (Documents & Folders) -->
    <q-dialog v-model="renameModal.open">
      <q-card class="mini-modal no-shadow">
        <q-card-section class="q-pb-xs">
          <div class="mini-modal-title">
            {{ renameModal.kind === 'folder' ? 'Rename folder' : 'Rename document' }}
          </div>
          <div class="mini-modal-sub">
            {{
              renameModal.kind === 'folder'
                ? 'Enter a clear title for this document folder.'
                : 'Update the display name of this uploaded file.'
            }}
          </div>
        </q-card-section>

        <q-card-section class="q-pt-sm">
          <q-input
            v-model="renameModal.value"
            autofocus
            dense
            outlined
            :placeholder="renameModal.kind === 'folder' ? 'Folder name' : 'Document name'"
            @keyup.enter="submitRename"
          />
        </q-card-section>

        <q-card-actions align="right" class="q-px-md q-pb-md q-pt-none">
          <q-btn v-close-popup flat dense no-caps label="Cancel" class="text-grey-7" />
          <q-btn
            unelevated
            dense
            no-caps
            label="Save Name"
            :loading="renameModal.saving"
            :disable="!renameModal.value?.trim()"
            class="primary-action-btn"
            @click="submitRename"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Create / Group into New Folder Dialog -->
    <q-dialog v-model="folderModal.open">
      <q-card class="mini-modal no-shadow">
        <q-card-section class="q-pb-xs">
          <div class="mini-modal-title">
            {{ folderModal.docIds.length ? 'Group into new folder' : 'Create new folder' }}
          </div>
          <div class="mini-modal-sub">
            {{
              folderModal.docIds.length
                ? `${folderModal.docIds.length} selected ${folderModal.docIds.length === 1 ? 'document' : 'documents'} will be placed inside this folder.`
                : 'Create an empty folder to organize employee scans and images.'
            }}
          </div>
        </q-card-section>

        <q-card-section class="q-pt-sm">
          <q-input
            v-model="folderModal.name"
            autofocus
            dense
            outlined
            placeholder="e.g. Service Records & Clearances"
            @keyup.enter="submitCreateFolder"
          >
            <template #prepend>
              <q-icon name="folder" size="18px" class="folder-accent-icon" />
            </template>
          </q-input>
        </q-card-section>

        <q-card-actions align="right" class="q-px-md q-pb-md q-pt-none">
          <q-btn v-close-popup flat dense no-caps label="Cancel" class="text-grey-7" />
          <q-btn
            unelevated
            dense
            no-caps
            :loading="folderModal.saving"
            :label="folderModal.docIds.length ? 'Create & Group' : 'Create Folder'"
            :disable="!folderModal.name?.trim()"
            class="primary-action-btn"
            @click="submitCreateFolder"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Move to Existing Folder Dialog -->
    <q-dialog v-model="moveModal.open">
      <q-card class="mini-modal no-shadow">
        <q-card-section class="q-pb-xs">
          <div class="mini-modal-title">Move to folder</div>
          <div class="mini-modal-sub">
            Choose a destination folder for
            {{
              moveModal.docIds.length === 1
                ? 'this document'
                : `${moveModal.docIds.length} documents`
            }}.
          </div>
        </q-card-section>

        <q-card-section class="q-pt-sm">
          <q-select
            v-model="moveModal.targetFolderId"
            :options="moveFolderOptions"
            emit-value
            map-options
            dense
            outlined
            options-dense
          >
            <template #prepend>
              <q-icon name="folder_open" size="18px" class="folder-accent-icon" />
            </template>
          </q-select>
        </q-card-section>

        <q-card-actions align="right" class="q-px-md q-pb-md q-pt-none">
          <q-btn v-close-popup flat dense no-caps label="Cancel" class="text-grey-7" />
          <q-btn
            unelevated
            dense
            no-caps
            label="Move Here"
            :loading="moveModal.saving"
            :disable="!moveModal.targetFolderId"
            class="primary-action-btn"
            @click="submitMoveToFolder"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Move to Category Dialog -->
    <q-dialog v-model="categoryModal.open">
      <q-card class="mini-modal no-shadow">
        <q-card-section class="q-pb-xs">
          <div class="mini-modal-title">Move to category</div>
          <div class="mini-modal-sub">
            Choose a category for
            {{
              categoryModal.docIds.length === 1
                ? 'this document'
                : `${categoryModal.docIds.length} documents`
            }}.
          </div>
        </q-card-section>

        <q-card-section class="q-pt-sm">
          <q-select
            v-model="categoryModal.targetCategoryId"
            :options="categorySelectOptions"
            emit-value
            map-options
            dense
            outlined
            options-dense
          >
            <template #prepend>
              <q-icon name="category" size="18px" class="folder-accent-icon" />
            </template>
          </q-select>
        </q-card-section>

        <q-card-actions align="right" class="q-px-md q-pb-md q-pt-none">
          <q-btn v-close-popup flat dense no-caps label="Cancel" class="text-grey-7" />
          <q-btn
            unelevated
            dense
            no-caps
            label="Move Category"
            :loading="categoryModal.saving"
            :disable="!categoryModal.targetCategoryId"
            class="primary-action-btn"
            @click="submitMoveToCategory"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Lightbox Image Viewer -->
    <q-dialog
      v-model="lightbox.open"
      transition-show="fade"
      transition-hide="fade"
      backdrop-filter="blur(6px)"
      @keydown.left="stepLightbox(-1)"
      @keydown.right="stepLightbox(1)"
    >
      <q-card v-if="currentLightboxDoc" class="lightbox-card column no-wrap no-shadow">
        <div class="lightbox-header row items-center no-wrap">
          <div class="col overflow-hidden">
            <div class="lightbox-title ellipsis">{{ currentLightboxDoc.document_name }}</div>
            <div class="lightbox-sub">
              {{ lightbox.index + 1 }} of {{ lightbox.list.length }}
              <span class="meta-dot">·</span>
              {{ categoryLabel(currentLightboxDoc.document_category_id) }}
              <span class="meta-dot">·</span>
              {{ formatSize(currentLightboxDoc.size) }}
              <template v-if="currentLightboxDoc.uploaded_at">
                <span class="meta-dot">·</span>
                {{ currentLightboxDoc.uploaded_at }}
              </template>
            </div>
          </div>

          <div class="row items-center q-gutter-x-xs no-wrap">
            <q-btn
              flat
              round
              dense
              icon="open_in_new"
              class="lightbox-btn"
              :href="currentLightboxDoc.url"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open in new tab"
            >
              <q-tooltip>Open in new tab</q-tooltip>
            </q-btn>
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="drive_file_rename_outline"
              class="lightbox-btn"
              aria-label="Rename"
              @click="openRenameDocument(currentLightboxDoc)"
            >
              <q-tooltip>Rename</q-tooltip>
            </q-btn>
            <q-btn
              flat
              round
              dense
              icon="download"
              class="lightbox-btn"
              :href="currentLightboxDoc.url"
              :download="currentLightboxDoc.original_name || currentLightboxDoc.document_name"
              target="_blank"
              aria-label="Download"
            >
              <q-tooltip>Download</q-tooltip>
            </q-btn>
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete_outline"
              class="lightbox-btn"
              color="negative"
              aria-label="Delete"
              @click="deleteLightboxDoc"
            >
              <q-tooltip>Delete</q-tooltip>
            </q-btn>
            <q-separator vertical inset class="q-mx-xs" />
            <q-btn
              v-close-popup
              flat
              round
              dense
              icon="close"
              class="lightbox-btn"
              aria-label="Close preview"
            />
          </div>
        </div>

        <div class="lightbox-stage col row items-center justify-center relative-position">
          <q-btn
            v-if="lightbox.list.length > 1"
            flat
            round
            icon="chevron_left"
            class="lightbox-nav prev"
            :disable="lightbox.index <= 0"
            @click="stepLightbox(-1)"
          />

          <img
            v-if="isImageDoc(currentLightboxDoc)"
            :src="currentLightboxDoc.url"
            :alt="currentLightboxDoc.document_name"
            class="lightbox-img"
          />
          <iframe
            v-else
            :key="currentLightboxDoc.id || currentLightboxDoc.url"
            :src="currentLightboxDoc.url"
            :title="currentLightboxDoc.document_name"
            class="lightbox-pdf"
          />

          <q-btn
            v-if="lightbox.list.length > 1"
            flat
            round
            icon="chevron_right"
            class="lightbox-nav next"
            :disable="lightbox.index >= lightbox.list.length - 1"
            @click="stepLightbox(1)"
          />
        </div>
      </q-card>
    </q-dialog>
  </q-dialog>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import employeeDocumentService, { resolveDocumentUrl } from '@/services/employeeDocumentService'

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB (Constants::MAX_FILE_SIZE_UPLOAD)
const ALLOWED_MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'])
const ALLOWED_EXTENSIONS = /\.(pdf|jpe?g|png)$/i

const props = defineProps({
  modelValue: Boolean,
  profileId: {
    type: [String, Number],
    default: null,
  },
  controlNo: {
    type: [String, Number],
    default: null,
  },
  employeeName: {
    type: String,
    default: '',
  },
  defaultCategoryKey: {
    type: String,
    default: '',
  },
  readonly: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])
const $q = useQuasar()

const dialogOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const effectiveControlNo = computed(() => {
  const value = props.controlNo ?? ''
  return String(value).trim()
})

const fileInputRef = ref(null)
const pickerIntent = ref('auto')
const pickerAllowMultiple = ref(true)
const directTargetFolderId = ref(null)

const loading = ref(false)
const uploading = ref(false)
const isDraggingFiles = ref(false)
let dragDepth = 0

const categories = ref([])
const folders = ref([])
const documents = ref([])
const failedImageIds = ref(new Set())
const activeCategoryId = ref(null)
const activeFolderId = ref(null)
const searchQuery = ref('')
const selectedIds = ref([])

// Upload staging state
const stagedFiles = ref([])
const uploadMode = ref('individual') // 'individual' | 'existing-folder' | 'current-folder'
const stagedCategoryId = ref(null)
const stagedTargetFolderId = ref(null)

// Modals
const renameModal = reactive({
  open: false,
  kind: 'document', // 'document' | 'folder'
  targetId: null,
  value: '',
  saving: false,
})

const folderModal = reactive({
  open: false,
  name: '',
  docIds: [],
  saving: false,
})

const moveModal = reactive({
  open: false,
  docIds: [],
  targetFolderId: null,
  saving: false,
})

const categoryModal = reactive({
  open: false,
  docIds: [],
  targetCategoryId: null,
  saving: false,
})

const lightbox = reactive({
  open: false,
  list: [],
  index: 0,
})

const uploadModalOpen = computed({
  get: () => stagedFiles.value.length > 0,
  set: (value) => {
    if (!value && !uploading.value) {
      clearStagedFiles()
    }
  },
})

const defaultCategoryId = computed(() => {
  const misc = categories.value.find((cat) => cat.key_name === 'misc')
  return misc?.id ?? categories.value[0]?.id ?? null
})

const activeCategory = computed(
  () => categories.value.find((cat) => sameId(cat.id, activeCategoryId.value)) || null,
)

const activeFolder = computed(
  () => folders.value.find((folder) => sameId(folder.id, activeFolderId.value)) || null,
)

const targetUploadFolder = computed(() => {
  if (activeFolder.value) return activeFolder.value
  if (uploadMode.value === 'existing-folder' && stagedTargetFolderId.value) {
    return folders.value.find((folder) => sameId(folder.id, stagedTargetFolderId.value)) || null
  }
  return null
})

// const activeCategoryDocuments = computed(() =>
//   documents.value.filter((doc) => sameId(doc.document_category_id, activeCategoryId.value)),
// )

const activeCategoryFolders = computed(() => {
  if (activeCategoryId.value === null) return []
  return folders.value.filter((folder) => {
    if (sameId(folder.category_id, activeCategoryId.value)) return true
    return documents.value.some(
      (doc) =>
        sameId(doc.folder_id, folder.id) &&
        sameId(doc.document_category_id, activeCategoryId.value),
    )
  })
})

const activeCategoryRootDocuments = computed(() =>
  documents.value.filter(
    (doc) => sameId(doc.document_category_id, activeCategoryId.value) && !doc.folder_id,
  ),
)

const activeFolderDocuments = computed(() => {
  if (activeFolderId.value === null) return []
  return documents.value.filter((doc) => {
    if (!sameId(doc.folder_id, activeFolderId.value)) return false
    if (activeCategoryId.value !== null) {
      return sameId(doc.document_category_id, activeCategoryId.value)
    }
    return true
  })
})

const normalizedQuery = computed(() => (searchQuery.value || '').trim().toLowerCase())

const filteredCategories = computed(() => {
  if (!normalizedQuery.value) return categories.value
  return categories.value.filter((cat) => {
    if (cat.name.toLowerCase().includes(normalizedQuery.value)) return true
    return categoryDocs(cat.id).some((doc) =>
      doc.document_name.toLowerCase().includes(normalizedQuery.value),
    )
  })
})

const filteredFolders = computed(() => {
  if (!normalizedQuery.value) return folders.value
  return folders.value.filter((folder) => {
    if (folder.name.toLowerCase().includes(normalizedQuery.value)) return true
    return folderDocs(folder.id).some((doc) =>
      doc.document_name.toLowerCase().includes(normalizedQuery.value),
    )
  })
})

const filteredRootDocuments = computed(() => {
  const rootDocs = documents.value.filter((doc) => !doc.folder_id)
  if (!normalizedQuery.value) return rootDocs
  return rootDocs.filter(
    (doc) =>
      doc.document_name.toLowerCase().includes(normalizedQuery.value) ||
      (doc.original_name || '').toLowerCase().includes(normalizedQuery.value),
  )
})

const visibleSelectableDocs = computed(() => {
  if (activeFolder.value) return activeFolderDocuments.value
  if (activeCategory.value) return activeCategoryRootDocuments.value
  return filteredRootDocuments.value
})

const allVisibleSelected = computed(
  () =>
    visibleSelectableDocs.value.length > 0 &&
    visibleSelectableDocs.value.every((doc) => selectedIds.value.includes(doc.id)),
)

const categorySelectOptions = computed(() =>
  categories.value.map((cat) => ({
    label: cat.name,
    value: cat.id,
  })),
)

const otherFoldersForActive = computed(() =>
  (activeCategoryId.value ? activeCategoryFolders.value : folders.value).filter(
    (folder) => folder.id !== activeFolderId.value,
  ),
)

const availableMoveFolders = computed(() => {
  if (activeFolder.value) return otherFoldersForActive.value
  if (activeCategoryId.value) return activeCategoryFolders.value
  return folders.value
})

const moveFolderOptions = computed(() =>
  availableMoveFolders.value.map((folder) => ({
    label: `${folder.name} (${folderDocs(folder.id).length})`,
    value: folder.id,
  })),
)

const currentLightboxDoc = computed(() => lightbox.list[lightbox.index] || null)

const commitUploadButtonLabel = computed(() => {
  const count = stagedFiles.value.length
  const noun = count === 1 ? 'File' : 'Files'
  if (uploadMode.value === 'current-folder' || uploadMode.value === 'existing-folder') {
    return `Add ${count} ${noun} to Folder`
  }
  return `Upload ${count} ${noun}`
})

function groupCacheStorageKey() {
  return effectiveControlNo.value ? `hris_doc_groups_meta_${effectiveControlNo.value}` : ''
}

function readCachedGroupMeta() {
  const key = groupCacheStorageKey()
  if (!key) return {}
  try {
    return JSON.parse(localStorage.getItem(key) || '{}') || {}
  } catch {
    return {}
  }
}

function saveCachedGroupMeta(groupId, name, categoryId = null) {
  const key = groupCacheStorageKey()
  if (!key || !groupId) return
  const map = readCachedGroupMeta()
  const existing = map[String(groupId)] || {}
  map[String(groupId)] = {
    name: name || existing.name || `Folder #${groupId}`,
    categoryId: categoryId ?? existing.categoryId ?? null,
  }
  try {
    localStorage.setItem(key, JSON.stringify(map))
  } catch {
    // Ignore storage quota issues
  }
}

function removeCachedGroupName(groupId) {
  const key = groupCacheStorageKey()
  if (!key || !groupId) return
  const map = readCachedGroupMeta()
  delete map[String(groupId)]
  try {
    localStorage.setItem(key, JSON.stringify(map))
  } catch {
    // Ignore storage quota issues
  }
}

function getApiErrorMessage(error, fallback = 'Request failed. Please try again.') {
  const data = error?.response?.data
  if (data?.errors && typeof data.errors === 'object') {
    const firstField = Object.values(data.errors)[0]
    if (Array.isArray(firstField) && firstField[0]) return firstField[0]
    if (typeof firstField === 'string') return firstField
  }
  return data?.message || error?.message || fallback
}

function formatDateLabel(dateValue) {
  if (!dateValue) return ''
  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) return String(dateValue)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(parsed)
}

function normalizeId(value) {
  if (value === null || value === undefined || value === '') return null
  const trimmed = String(value).trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  return Number.isFinite(num) && String(num) === trimmed ? num : trimmed
}

function sameId(a, b) {
  if (a === null || a === undefined || b === null || b === undefined) return false
  return String(a) === String(b)
}

function normalizeCategoryToken(text = '') {
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
}

function matchesCategoryKey(cat, targetKey) {
  if (!cat || !targetKey) return false
  const target = normalizeCategoryToken(targetKey)
  const keyToken = normalizeCategoryToken(cat.key_name)
  const nameToken = normalizeCategoryToken(cat.name)
  return (
    keyToken === target ||
    keyToken === `${target}s` ||
    nameToken === target ||
    nameToken === `${target}s` ||
    nameToken.includes(target)
  )
}

function normalizeDocument(doc, fallbackCategoryId = null) {
  return {
    ...doc,
    id: normalizeId(doc.id),
    document_name: doc.title || doc.document_name || doc.file_name || 'Untitled Document',
    original_name: doc.file_name || doc.title || '',
    mime_type: doc.mime_type || '',
    size: Number(doc.file_size ?? doc.size ?? 0),
    document_category_id: normalizeId(doc.document_category_id ?? fallbackCategoryId),
    folder_id: normalizeId(doc.document_group_id ?? doc.folder_id),
    document_group_id: normalizeId(doc.document_group_id ?? doc.folder_id),
    uploaded_at: formatDateLabel(doc.created_at || doc.updated_at || doc.uploaded_at),
    url: resolveDocumentUrl(doc),
  }
}

function rebuildFoldersFromDocuments(docsList) {
  const cachedMeta = readCachedGroupMeta()
  const existingMap = new Map(folders.value.map((f) => [normalizeId(f.id), f]))
  const nextMap = new Map()

  // Preserve explicitly created (even empty) folders in the current session
  folders.value.forEach((f) => {
    const id = normalizeId(f.id)
    if (id !== null) nextMap.set(id, { ...f, id, category_id: normalizeId(f.category_id) })
  })

  docsList.forEach((doc) => {
    const groupId = normalizeId(doc.folder_id ?? doc.document_group_id)
    if (groupId === null) return
    const backendGroupName = doc.group?.name || doc.document_group?.name
    const meta = cachedMeta[String(groupId)] || {}
    const inferredCategoryId = normalizeId(doc.document_category_id ?? meta.categoryId)
    if (backendGroupName) {
      saveCachedGroupMeta(groupId, backendGroupName, inferredCategoryId)
    }
    const existing = nextMap.get(groupId) || existingMap.get(groupId)
    nextMap.set(groupId, {
      id: groupId,
      name: backendGroupName || existing?.name || meta.name || `Folder #${groupId}`,
      category_id: existing?.category_id ?? inferredCategoryId,
      updated_at: doc.uploaded_at || existing?.updated_at || '',
    })
  })

  folders.value = Array.from(nextMap.values())
}

async function initializeGallery() {
  activeCategoryId.value = null
  activeFolderId.value = null
  searchQuery.value = ''
  selectedIds.value = []
  folders.value = []
  documents.value = []
  categories.value = []
  failedImageIds.value = new Set()

  if (!effectiveControlNo.value) {
    $q.notify({
      type: 'warning',
      message: 'Employee Control No. is missing. Cannot load documents.',
      position: 'top',
    })
    return
  }

  loading.value = true
  try {
    const rootRes = await employeeDocumentService.getRoot(effectiveControlNo.value)
    const rootCategories = Array.isArray(rootRes.data?.data) ? rootRes.data.data : []

    if (rootCategories.length) {
      categories.value = rootCategories.map((cat) => ({ ...cat, id: normalizeId(cat.id) }))
    } else {
      const lookupRes = await employeeDocumentService.getCategories()
      const rawCats = Array.isArray(lookupRes.data) ? lookupRes.data : lookupRes.data?.data || []
      categories.value = rawCats.map((cat) => ({ ...cat, id: normalizeId(cat.id) }))
    }

    stagedCategoryId.value = defaultCategoryId.value

    if (categories.value.length) {
      const categoryResults = await Promise.all(
        categories.value.map((cat) =>
          employeeDocumentService
            .getCategoryDocuments(effectiveControlNo.value, cat.id)
            .then((res) =>
              (Array.isArray(res.data?.data) ? res.data.data : []).map((doc) =>
                normalizeDocument(doc, cat.id),
              ),
            )
            .catch(() => []),
        ),
      )

      const mergedDocs = categoryResults.flat()
      // Sort newest first by created_at / id
      mergedDocs.sort((a, b) => Number(b.id) - Number(a.id))
      documents.value = mergedDocs
      rebuildFoldersFromDocuments(mergedDocs)
    }

    if (props.defaultCategoryKey && categories.value.length) {
      const matchedCategory = categories.value.find((cat) =>
        matchesCategoryKey(cat, props.defaultCategoryKey),
      )
      if (matchedCategory) {
        activeCategoryId.value = matchedCategory.id
        stagedCategoryId.value = matchedCategory.id
      }
    }
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getApiErrorMessage(error, 'Failed to load employee documents.'),
      position: 'top',
    })
  } finally {
    loading.value = false
  }
}

function resetTransientState() {
  clearStagedFiles()
  selectedIds.value = []
  searchQuery.value = ''
  isDraggingFiles.value = false
  dragDepth = 0
}

function markImageFailed(docId) {
  if (!docId) return
  const next = new Set(failedImageIds.value)
  next.add(docId)
  failedImageIds.value = next
}

function categoryDocs(categoryId) {
  return documents.value.filter((doc) => sameId(doc.document_category_id, categoryId))
}

function categoryCount(categoryId) {
  const loaded = categoryDocs(categoryId).length
  if (loaded) return loaded
  const cat = categories.value.find((c) => sameId(c.id, categoryId))
  return Array.isArray(cat?.employee_documents) ? cat.employee_documents.length : 0
}

function categoryIcon(keyName = '') {
  const key = String(keyName).toLowerCase()
  if (key === 'pds') return 'assignment_ind'
  if (key === 'appointment') return 'badge'
  if (key === 'service_record' || key === 'service-record') return 'work_history'
  return 'folder_special'
}

function categoryTone(keyName = '') {
  const key = String(keyName).toLowerCase()
  if (key === 'appointment') return 'green'
  if (key === 'pds') return 'blue'
  if (key === 'service_record' || key === 'service-record') return 'indigo'
  return 'amber'
}

function nextTickPicker(intent = 'auto') {
  pickerIntent.value = intent
  if (intent !== 'direct-folder') {
    directTargetFolderId.value = null
  }
  requestAnimationFrame(() => {
    if (fileInputRef.value) {
      fileInputRef.value.value = ''
      fileInputRef.value.click()
    }
  })
}

function categoryPreviewDocs(categoryId) {
  const loaded = categoryDocs(categoryId)
  if (loaded.length) return loaded.slice(0, 4)
  const cat = categories.value.find((c) => sameId(c.id, categoryId))
  const previews = Array.isArray(cat?.employee_documents) ? cat.employee_documents : []
  return previews.slice(0, 4).map((doc) => normalizeDocument(doc, categoryId))
}

function categoryTotalSize(categoryId) {
  return categoryDocs(categoryId).reduce((sum, doc) => sum + (Number(doc.size) || 0), 0)
}

function categoryLabel(categoryId) {
  return categories.value.find((c) => sameId(c.id, categoryId))?.name || 'Uncategorized'
}

function folderDocs(folderId) {
  return documents.value.filter((doc) => sameId(doc.folder_id, folderId))
}

function categoryFolderDocs(folderId, categoryId) {
  return documents.value.filter(
    (doc) => sameId(doc.folder_id, folderId) && sameId(doc.document_category_id, categoryId),
  )
}

function categoryFolderPreviewDocs(folderId, categoryId) {
  return categoryFolderDocs(folderId, categoryId).slice(0, 4)
}

function categoryFolderTotalSize(folderId, categoryId) {
  return docsTotalSize(categoryFolderDocs(folderId, categoryId))
}

function docsTotalSize(list = []) {
  return list.reduce((sum, doc) => sum + (Number(doc.size) || 0), 0)
}

function folderPreviewDocs(folderId) {
  return folderDocs(folderId).slice(0, 4)
}

function folderTotalSize(folderId) {
  return folderDocs(folderId).reduce((sum, doc) => sum + (Number(doc.size) || 0), 0)
}

function folderCategoryId(folderId) {
  const normalizedFolderId = normalizeId(folderId)
  if (normalizedFolderId === null) return null
  const folder = folders.value.find((f) => sameId(f.id, normalizedFolderId))
  if (folder?.category_id) return normalizeId(folder.category_id)
  const firstDoc = documents.value.find((doc) => sameId(doc.folder_id, normalizedFolderId))
  return normalizeId(firstDoc?.document_category_id)
}

async function openCategory(categoryId) {
  const normalizedCatId = normalizeId(categoryId)
  activeCategoryId.value = normalizedCatId
  activeFolderId.value = null
  selectedIds.value = []
  searchQuery.value = ''
  stagedCategoryId.value = normalizedCatId

  if (!effectiveControlNo.value) return
  try {
    const res = await employeeDocumentService.getCategoryDocuments(
      effectiveControlNo.value,
      normalizedCatId,
    )
    const freshDocs = (Array.isArray(res.data?.data) ? res.data.data : []).map((doc) =>
      normalizeDocument(doc, normalizedCatId),
    )
    const others = documents.value.filter(
      (doc) => !sameId(doc.document_category_id, normalizedCatId),
    )
    documents.value = [...freshDocs, ...others].sort((a, b) => Number(b.id) - Number(a.id))
    rebuildFoldersFromDocuments(documents.value)
  } catch {
    // Keep already-loaded documents if refresh fails
  }
}

async function openFolder(folderId, categoryId = null) {
  const normalizedFolderId = normalizeId(folderId)
  activeFolderId.value = normalizedFolderId
  activeCategoryId.value =
    normalizeId(categoryId) ?? activeCategoryId.value ?? folderCategoryId(normalizedFolderId)
  selectedIds.value = []
  searchQuery.value = ''
  if (stagedFiles.value.length) {
    uploadMode.value = 'current-folder'
  }

  try {
    const res = await employeeDocumentService.getGroupDocuments(normalizedFolderId)
    const freshGroupDocs = (Array.isArray(res.data?.data) ? res.data.data : []).map((doc) =>
      normalizeDocument(doc),
    )
    if (freshGroupDocs.length) {
      const freshIds = new Set(freshGroupDocs.map((d) => d.id))
      const others = documents.value.filter(
        (doc) => !sameId(doc.folder_id, normalizedFolderId) && !freshIds.has(doc.id),
      )
      documents.value = [...freshGroupDocs, ...others].sort((a, b) => Number(b.id) - Number(a.id))
      rebuildFoldersFromDocuments(documents.value)
    }
  } catch {
    // Keep already-loaded documents if refresh fails
  }
}

function closeFolderToCategory() {
  activeFolderId.value = null
  selectedIds.value = []
  if (stagedFiles.value.length && uploadMode.value === 'current-folder') {
    uploadMode.value = 'individual'
  }
}

function closeAllViews() {
  activeFolderId.value = null
  activeCategoryId.value = null
  selectedIds.value = []
  if (stagedFiles.value.length && uploadMode.value === 'current-folder') {
    uploadMode.value = 'individual'
  }
}

function isImageDoc(doc) {
  if (!doc) return false
  if (doc.mime_type?.startsWith('image/')) return true
  if (typeof doc.url === 'string' && doc.url.startsWith('data:image/')) return true
  return /\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(doc.original_name || doc.document_name || '')
}

function stripExtension(filename = '') {
  return filename.replace(/\.[^/.]+$/, '') || filename
}

function formatTodayLabel() {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(new Date())
}

// File Picking & Drag-and-Drop
function triggerFilePicker(intent = 'auto') {
  if (props.readonly) return
  pickerAllowMultiple.value = true
  nextTickPicker(intent)
}

function addImagesDirectlyToFolder(folderId) {
  if (props.readonly) return
  pickerAllowMultiple.value = true
  directTargetFolderId.value = folderId
  pickerIntent.value = 'direct-folder'
  requestAnimationFrame(() => {
    if (fileInputRef.value) {
      fileInputRef.value.value = ''
      fileInputRef.value.click()
    }
  })
}

function filterValidFiles(fileList) {
  const valid = []
  const rejected = []

  fileList.forEach((file) => {
    const typeOk =
      ALLOWED_MIME_TYPES.has((file.type || '').toLowerCase()) || ALLOWED_EXTENSIONS.test(file.name)
    const sizeOk = (file.size || 0) <= MAX_FILE_SIZE_BYTES

    if (!typeOk) {
      rejected.push(`${file.name} (only JPG, PNG, or PDF allowed)`)
    } else if (!sizeOk) {
      rejected.push(`${file.name} (exceeds 10 MB limit)`)
    } else {
      valid.push(file)
    }
  })

  if (rejected.length) {
    $q.notify({
      type: 'warning',
      message: `Skipped: ${rejected.slice(0, 2).join(', ')}${rejected.length > 2 ? ` +${rejected.length - 2} more` : ''}`,
      position: 'top',
    })
  }

  return valid
}

function onFileInputChange(event) {
  const files = filterValidFiles(Array.from(event.target.files || []))
  if (!files.length) return
  stageIncomingFiles(files, pickerIntent.value)
}

function onDragEnter() {
  if (props.readonly || (!activeFolder.value && !activeCategory.value)) return
  dragDepth += 1
  isDraggingFiles.value = true
}

function onDragOver() {
  if (props.readonly || (!activeFolder.value && !activeCategory.value)) return
  isDraggingFiles.value = true
}

function onDragLeave() {
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0) {
    isDraggingFiles.value = false
  }
}

function onDropFiles(event) {
  dragDepth = 0
  isDraggingFiles.value = false
  if (props.readonly || (!activeFolder.value && !activeCategory.value)) return
  const files = filterValidFiles(Array.from(event.dataTransfer?.files || []))
  if (!files.length) return
  stageIncomingFiles(files, activeFolder.value ? 'current-folder' : 'auto')
}

function stageIncomingFiles(files, intent = 'auto') {
  const newItems = files.map((file, idx) => ({
    tempId: `stage-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
    file,
    title: stripExtension(file.name),
    originalName: file.name,
    mimeType: file.type || 'image/jpeg',
    size: file.size || 0,
    isImage: file.type.startsWith('image/') || /\.(jpe?g|png)$/i.test(file.name),
    previewUrl: URL.createObjectURL(file),
  }))

  const wasEmpty = stagedFiles.value.length === 0
  stagedFiles.value = [...stagedFiles.value, ...newItems]

  // Always align category with the currently open Category or Folder
  stagedCategoryId.value =
    activeCategoryId.value || folderCategoryId(activeFolderId.value) || defaultCategoryId.value

  if (intent === 'direct-folder' && directTargetFolderId.value) {
    uploadMode.value = 'existing-folder'
    stagedTargetFolderId.value = directTargetFolderId.value
    return
  }

  if (activeFolder.value) {
    uploadMode.value = 'current-folder'
    stagedTargetFolderId.value = null
    return
  }

  if (wasEmpty || intent !== 'append') {
    uploadMode.value = 'individual'
    stagedTargetFolderId.value = null
  }
}

function onUploadModalHide() {
  if (!uploading.value && stagedFiles.value.length) {
    clearStagedFiles()
  }
}

function removeStagedFile(tempId) {
  const idx = stagedFiles.value.findIndex((item) => item.tempId === tempId)
  if (idx === -1) return
  if (stagedFiles.value[idx].previewUrl?.startsWith('blob:')) {
    URL.revokeObjectURL(stagedFiles.value[idx].previewUrl)
  }
  stagedFiles.value.splice(idx, 1)
}

function clearStagedFiles() {
  stagedFiles.value.forEach((item) => {
    if (item.previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(item.previewUrl)
    }
  })
  stagedFiles.value = []
  uploadMode.value = 'individual'
  stagedTargetFolderId.value = null
  directTargetFolderId.value = null
}

async function commitStagedUpload() {
  if (!stagedFiles.value.length) return
  if (!effectiveControlNo.value) {
    $q.notify({
      type: 'negative',
      message: 'Employee Control No. is required to upload.',
      position: 'top',
    })
    return
  }

  const categoryId =
    activeCategoryId.value ||
    stagedCategoryId.value ||
    folderCategoryId(activeFolderId.value) ||
    defaultCategoryId.value
  if (!categoryId) {
    $q.notify({
      type: 'negative',
      message: 'No active document category found.',
      position: 'top',
    })
    return
  }

  let destinationFolderId = null

  uploading.value = true
  try {
    // 1. Determine target DocumentGroup (when adding directly into a folder)
    if (activeFolder.value) {
      destinationFolderId = activeFolder.value.id
    } else if (uploadMode.value === 'existing-folder') {
      destinationFolderId = stagedTargetFolderId.value || null
    }

    // 2. Upload single or batch files to backend
    let rawCreated = []
    if (stagedFiles.value.length === 1) {
      const payload = new FormData()
      payload.append('document_category_id', String(categoryId))
      payload.append('file', stagedFiles.value[0].file)
      const res = await employeeDocumentService.uploadSingle(effectiveControlNo.value, payload)
      if (res.data?.data) {
        rawCreated = [res.data.data]
      }
    } else {
      const payload = new FormData()
      payload.append('document_category_id', String(categoryId))
      stagedFiles.value.forEach((item) => {
        payload.append('files[]', item.file)
      })
      const res = await employeeDocumentService.uploadBatch(effectiveControlNo.value, payload)
      rawCreated = Array.isArray(res.data?.data) ? res.data.data : []
    }

    // 3. Apply custom titles edited in the staging strip (backend defaults title to original filename)
    const renamedDocs = await Promise.all(
      rawCreated.map(async (doc, idx) => {
        const desiredTitle = stagedFiles.value[idx]?.title?.trim()
        if (desiredTitle && desiredTitle !== doc.title) {
          try {
            const renameRes = await employeeDocumentService.renameDocument(doc.id, desiredTitle)
            return renameRes.data?.data || { ...doc, title: desiredTitle }
          } catch {
            return doc
          }
        }
        return doc
      }),
    )

    // 4. Attach uploaded documents to target DocumentGroup if applicable
    let finalRawDocs = renamedDocs
    if (destinationFolderId && renamedDocs.length) {
      const uploadedIds = renamedDocs.map((d) => d.id)
      const moveRes = await employeeDocumentService.moveToGroup(uploadedIds, destinationFolderId)
      if (Array.isArray(moveRes.data?.data) && moveRes.data.data.length) {
        finalRawDocs = moveRes.data.data
      } else {
        finalRawDocs = renamedDocs.map((d) => ({ ...d, document_group_id: destinationFolderId }))
      }
    }

    const createdDocs = finalRawDocs.map((doc) => normalizeDocument(doc, categoryId))
    documents.value = [...createdDocs, ...documents.value]

    const uploadedCount = createdDocs.length
    clearStagedFiles()

    if (destinationFolderId) {
      const target = folders.value.find((f) => sameId(f.id, destinationFolderId))
      $q.notify({
        type: 'positive',
        message: `Added ${uploadedCount} ${uploadedCount === 1 ? 'file' : 'files'} to "${target?.name || 'folder'}"`,
        position: 'top',
      })
    } else {
      $q.notify({
        type: 'positive',
        message: `Uploaded ${uploadedCount} ${uploadedCount === 1 ? 'document' : 'documents'}`,
        position: 'top',
      })
    }
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getApiErrorMessage(error, 'Failed to upload documents.'),
      position: 'top',
    })
  } finally {
    uploading.value = false
  }
}

// Selection Helpers
function toggleSelect(docId) {
  if (selectedIds.value.includes(docId)) {
    selectedIds.value = selectedIds.value.filter((id) => id !== docId)
  } else {
    selectedIds.value = [...selectedIds.value, docId]
  }
}

function toggleSelectAllVisible() {
  if (allVisibleSelected.value) {
    const visibleSet = new Set(visibleSelectableDocs.value.map((d) => d.id))
    selectedIds.value = selectedIds.value.filter((id) => !visibleSet.has(id))
  } else {
    const merged = new Set([...selectedIds.value, ...visibleSelectableDocs.value.map((d) => d.id)])
    selectedIds.value = Array.from(merged)
  }
}

// Renaming
function openRenameDocument(doc) {
  renameModal.kind = 'document'
  renameModal.targetId = doc.id
  renameModal.value = doc.document_name || ''
  renameModal.saving = false
  renameModal.open = true
}

function openRenameFolder(folder) {
  renameModal.kind = 'folder'
  renameModal.targetId = folder.id
  renameModal.value = folder.name || ''
  renameModal.saving = false
  renameModal.open = true
}

async function submitRename() {
  const newName = renameModal.value?.trim()
  if (!newName || !renameModal.targetId) return

  renameModal.saving = true
  try {
    if (renameModal.kind === 'folder') {
      const res = await employeeDocumentService.renameGroup(renameModal.targetId, newName)
      const updatedName = res.data?.data?.name || newName
      const folder = folders.value.find((item) => item.id === renameModal.targetId)
      if (folder) {
        folder.name = updatedName
      }
      saveCachedGroupMeta(renameModal.targetId, updatedName, folder?.category_id ?? null)
      renameModal.open = false
      $q.notify({ type: 'positive', message: 'Folder renamed', position: 'top' })
      return
    }

    const res = await employeeDocumentService.renameDocument(renameModal.targetId, newName)
    const updatedDoc = res.data?.data
    const doc = documents.value.find((item) => item.id === renameModal.targetId)
    if (doc) {
      doc.title = updatedDoc?.title || newName
      doc.document_name = updatedDoc?.title || newName
    }
    const lbDoc = lightbox.list.find((item) => item.id === renameModal.targetId)
    if (lbDoc) {
      lbDoc.document_name = updatedDoc?.title || newName
    }
    renameModal.open = false
    $q.notify({ type: 'positive', message: 'Document renamed', position: 'top' })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getApiErrorMessage(error, 'Failed to rename.'),
      position: 'top',
    })
  } finally {
    renameModal.saving = false
  }
}

// Folder Creation & Grouping
function openCreateFolderDialog(docIds = []) {
  folderModal.docIds = docIds
  folderModal.name = ''
  folderModal.saving = false
  folderModal.open = true
}

async function submitCreateFolder() {
  const trimmed = folderModal.name?.trim()
  if (!trimmed || !effectiveControlNo.value) return

  folderModal.saving = true
  try {
    const res = await employeeDocumentService.createGroup(effectiveControlNo.value, trimmed)
    const groupData = res.data?.data
    if (!groupData?.id) {
      throw new Error('Folder creation did not return a valid group ID.')
    }

    const newFolder = {
      id: groupData.id,
      name: groupData.name || trimmed,
      category_id: activeCategoryId.value || null,
      updated_at:
        formatDateLabel(groupData.updated_at || groupData.created_at) || formatTodayLabel(),
    }
    saveCachedGroupMeta(newFolder.id, newFolder.name, newFolder.category_id)
    folders.value = [newFolder, ...folders.value]

    if (folderModal.docIds.length) {
      await employeeDocumentService.moveToGroup(folderModal.docIds, newFolder.id)
      const idSet = new Set(folderModal.docIds)
      documents.value.forEach((doc) => {
        if (idSet.has(doc.id)) {
          doc.folder_id = newFolder.id
          doc.document_group_id = newFolder.id
        }
      })
      selectedIds.value = selectedIds.value.filter((id) => !idSet.has(id))
      $q.notify({
        type: 'positive',
        message: `Grouped ${folderModal.docIds.length} ${folderModal.docIds.length === 1 ? 'item' : 'items'} into "${newFolder.name}"`,
        position: 'top',
      })
    } else {
      $q.notify({
        type: 'positive',
        message: `Folder "${newFolder.name}" created`,
        position: 'top',
      })
    }

    folderModal.open = false
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getApiErrorMessage(error, 'Failed to create folder.'),
      position: 'top',
    })
  } finally {
    folderModal.saving = false
  }
}

// Move to Existing Folder & Remove from Folder
function openMoveDialog(docIds = []) {
  if (!availableMoveFolders.value.length) return
  moveModal.docIds = docIds
  moveModal.targetFolderId = availableMoveFolders.value[0]?.id || null
  moveModal.saving = false
  moveModal.open = true
}

async function submitMoveToFolder() {
  if (!moveModal.targetFolderId || !moveModal.docIds.length) return

  moveModal.saving = true
  try {
    await employeeDocumentService.moveToGroup(moveModal.docIds, moveModal.targetFolderId)
    const target = folders.value.find((f) => f.id === moveModal.targetFolderId)
    const idSet = new Set(moveModal.docIds)

    documents.value.forEach((doc) => {
      if (idSet.has(doc.id)) {
        doc.folder_id = moveModal.targetFolderId
        doc.document_group_id = moveModal.targetFolderId
      }
    })

    selectedIds.value = selectedIds.value.filter((id) => !idSet.has(id))
    moveModal.open = false

    $q.notify({
      type: 'positive',
      message: `Moved to "${target?.name || 'folder'}"`,
      position: 'top',
    })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getApiErrorMessage(error, 'Failed to move documents to folder.'),
      position: 'top',
    })
  } finally {
    moveModal.saving = false
  }
}

// Move to Category
function openMoveCategoryDialog(docIds = []) {
  if (!categories.value.length || !docIds.length) return
  const firstDoc = documents.value.find((d) => d.id === docIds[0])
  categoryModal.docIds = docIds
  categoryModal.targetCategoryId =
    categories.value.find((c) => c.id !== firstDoc?.document_category_id)?.id ||
    categories.value[0]?.id ||
    null
  categoryModal.saving = false
  categoryModal.open = true
}

async function submitMoveToCategory() {
  if (!categoryModal.targetCategoryId || !categoryModal.docIds.length) return

  categoryModal.saving = true
  try {
    const res = await employeeDocumentService.moveToCategory(
      categoryModal.docIds,
      categoryModal.targetCategoryId,
    )
    const updatedList = Array.isArray(res.data?.data) ? res.data.data : []
    const updatedMap = new Map(updatedList.map((d) => [d.id, d]))
    const idSet = new Set(categoryModal.docIds)

    documents.value = documents.value.map((doc) => {
      if (!idSet.has(doc.id)) return doc
      const fresh = updatedMap.get(doc.id)
      return fresh
        ? normalizeDocument(fresh, categoryModal.targetCategoryId)
        : { ...doc, document_category_id: categoryModal.targetCategoryId }
    })

    const target = categories.value.find((c) => c.id === categoryModal.targetCategoryId)
    selectedIds.value = selectedIds.value.filter((id) => !idSet.has(id))
    categoryModal.open = false

    $q.notify({
      type: 'positive',
      message: `Moved to "${target?.name || 'category'}"`,
      position: 'top',
    })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getApiErrorMessage(error, 'Failed to move documents to category.'),
      position: 'top',
    })
  } finally {
    categoryModal.saving = false
  }
}

async function removeDocumentsFromFolder(docIds = []) {
  if (!docIds.length) return
  try {
    await employeeDocumentService.moveToGroup(docIds, null)
    const idSet = new Set(docIds)
    documents.value.forEach((doc) => {
      if (idSet.has(doc.id)) {
        doc.folder_id = null
        doc.document_group_id = null
      }
    })
    selectedIds.value = selectedIds.value.filter((id) => !idSet.has(id))

    $q.notify({
      type: 'positive',
      message:
        docIds.length === 1
          ? 'Removed from folder (kept in individual documents)'
          : `Removed ${docIds.length} items from folder`,
      position: 'top',
    })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getApiErrorMessage(error, 'Failed to remove documents from folder.'),
      position: 'top',
    })
  }
}

async function ungroupFolder(folder) {
  const docsInFolder = folderDocs(folder.id)
  const docIds = docsInFolder.map((d) => d.id)

  try {
    if (docIds.length) {
      await employeeDocumentService.moveToGroup(docIds, null)
    }
    await employeeDocumentService.deleteGroup(folder.id)

    documents.value.forEach((doc) => {
      if (doc.folder_id === folder.id) {
        doc.folder_id = null
        doc.document_group_id = null
      }
    })
    folders.value = folders.value.filter((item) => item.id !== folder.id)
    removeCachedGroupName(folder.id)
    if (activeFolderId.value === folder.id) {
      activeFolderId.value = null
    }
    selectedIds.value = []

    $q.notify({
      type: 'positive',
      message: `Ungrouped "${folder.name}" (${docIds.length} ${docIds.length === 1 ? 'image' : 'images'} moved to individual documents)`,
      position: 'top',
    })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getApiErrorMessage(error, 'Failed to ungroup folder.'),
      position: 'top',
    })
  }
}

function confirmDeleteFolder(folder) {
  const count = folderDocs(folder.id).length
  $q.dialog({
    title: 'Delete folder?',
    message: count
      ? `Delete "${folder.name}" and its ${count} ${count === 1 ? 'document' : 'documents'} permanently? (Tip: Use "Ungroup" if you want to keep the images.)`
      : `Delete empty folder "${folder.name}"?`,
    cancel: true,
    persistent: true,
    ok: {
      label: 'Delete Folder',
      color: 'negative',
      unelevated: true,
      noCaps: true,
    },
  }).onOk(async () => {
    try {
      await employeeDocumentService.deleteGroup(folder.id)
      documents.value = documents.value.filter((doc) => doc.folder_id !== folder.id)
      folders.value = folders.value.filter((item) => item.id !== folder.id)
      removeCachedGroupName(folder.id)
      if (activeFolderId.value === folder.id) {
        activeFolderId.value = null
      }
      selectedIds.value = []
      $q.notify({ type: 'positive', message: `Deleted folder "${folder.name}"`, position: 'top' })
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: getApiErrorMessage(error, 'Failed to delete folder.'),
        position: 'top',
      })
    }
  })
}

function confirmDeleteDocuments(docIds = []) {
  if (!docIds.length) return
  const singleDoc = docIds.length === 1 ? documents.value.find((d) => d.id === docIds[0]) : null

  $q.dialog({
    title: docIds.length === 1 ? 'Delete document?' : `Delete ${docIds.length} documents?`,
    message: singleDoc
      ? `Remove “${singleDoc.document_name}” permanently?`
      : `Remove ${docIds.length} selected documents permanently?`,
    cancel: true,
    persistent: true,
    ok: {
      label: 'Delete',
      color: 'negative',
      unelevated: true,
      noCaps: true,
    },
  }).onOk(async () => {
    try {
      if (docIds.length === 1) {
        await employeeDocumentService.deleteDocument(docIds[0])
      } else {
        await employeeDocumentService.batchDeleteDocuments(docIds)
      }

      const idSet = new Set(docIds)
      documents.value = documents.value.filter((item) => !idSet.has(item.id))
      selectedIds.value = selectedIds.value.filter((id) => !idSet.has(id))

      $q.notify({
        type: 'positive',
        message: docIds.length === 1 ? 'Document deleted' : `${docIds.length} documents deleted`,
        position: 'top',
      })
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: getApiErrorMessage(error, 'Failed to delete documents.'),
        position: 'top',
      })
    }
  })
}

// Lightbox Viewer
function openLightbox(list, index = 0) {
  lightbox.list = [...list]
  lightbox.index = index
  lightbox.open = true
}

function stepLightbox(delta) {
  const next = lightbox.index + delta
  if (next >= 0 && next < lightbox.list.length) {
    lightbox.index = next
  }
}

// async function removeLightboxDocFromFolder() {
//   const doc = currentLightboxDoc.value
//   if (!doc) return
//   await removeDocumentsFromFolder([doc.id])
//   if (activeFolder.value) {
//     lightbox.list.splice(lightbox.index, 1)
//     if (!lightbox.list.length) {
//       lightbox.open = false
//     } else if (lightbox.index >= lightbox.list.length) {
//       lightbox.index = lightbox.list.length - 1
//     }
//   }
// }

function deleteLightboxDoc() {
  const doc = currentLightboxDoc.value
  if (!doc) return
  $q.dialog({
    title: 'Delete document?',
    message: `Remove “${doc.document_name}” permanently?`,
    cancel: true,
    persistent: true,
    ok: { label: 'Delete', color: 'negative', unelevated: true, noCaps: true },
  }).onOk(async () => {
    try {
      await employeeDocumentService.deleteDocument(doc.id)
      documents.value = documents.value.filter((item) => item.id !== doc.id)
      selectedIds.value = selectedIds.value.filter((id) => id !== doc.id)
      lightbox.list.splice(lightbox.index, 1)
      if (!lightbox.list.length) {
        lightbox.open = false
      } else if (lightbox.index >= lightbox.list.length) {
        lightbox.index = lightbox.list.length - 1
      }
      $q.notify({ type: 'positive', message: 'Document deleted', position: 'top' })
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: getApiErrorMessage(error, 'Failed to delete document.'),
        position: 'top',
      })
    }
  })
}

function formatSize(bytes = 0) {
  if (!bytes) return '0 KB'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** index).toFixed(index > 1 ? 1 : 0)} ${units[index]}`
}
</script>

<style scoped>
.hidden-file-input {
  display: none;
}

.documents-gallery-dialog {
  width: min(1080px, calc(100vw - 28px));
  max-width: 1080px;
  min-height: 460px;
  max-height: min(820px, calc(100vh - 32px));
  border: 1px solid #dfe6e2;
  border-radius: 16px;
  overflow: hidden;
  background: #ffffff;
  position: relative;
}

/* Drag & Drop Overlay */
.drop-overlay {
  position: absolute;
  inset: 0;
  z-index: 40;
  background: rgba(248, 251, 249, 0.92);
  padding: 24px;
}

.drop-overlay-box {
  width: 100%;
  height: 100%;
  border: 2px dashed #1c7c54;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.drop-overlay-title {
  color: #1e2933;
  font-size: 15px;
  font-weight: 600;
}

.drop-overlay-sub {
  color: #6c7a73;
  font-size: 12.5px;
  margin-top: 4px;
}

/* Header */
.dialog-header {
  padding: 16px 24px;
  background: #ffffff;
}

.header-mark {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: #006430;
  background: #eaf5ee;
  border: 1px solid #d7ebdf;
  border-radius: 10px;
}

.dialog-title {
  color: #1b262c;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.header-count-pill {
  padding: 2px 9px;
  border-radius: 999px;
  background: #f2f5f3;
  border: 1px solid #dde4e0;
  color: #4a5a52;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.header-action-btn {
  color: #1f2d26;
  border-color: #d5ded9;
  background: #ffffff;
  font-size: 12.5px;
  font-weight: 500;
  padding: 5px 12px;
  border-radius: 8px;
}

.header-action-btn:hover {
  border-color: #1c7c54;
  color: #006430;
  background: #f6faf7;
}

.dialog-subtitle {
  color: #6e7c75;
  font-size: 12.5px;
  margin-top: 2px;
}

.meta-dot {
  margin: 0 5px;
  opacity: 0.65;
}

.close-button {
  color: #5b6862;
}

/* Toolbar */
.gallery-toolbar {
  padding: 11px 24px;
  background: #fafcfb;
  min-height: 54px;
}

.search-input {
  width: 100%;
  background: #ffffff;
  border-radius: 8px;
}

.search-input :deep(.q-field__native) {
  text-transform: none;
}

.search-input :deep(.q-field__control) {
  height: 36px;
  border-radius: 8px;
}

.all-categories-pill {
  color: #24332b;
  border-color: #d5ded9;
  background: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  padding: 5px 13px;
  border-radius: 8px;
  white-space: nowrap;
}

.breadcrumb-back-btn {
  color: #4c5d55;
  font-size: 12.5px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 6px;
}

.breadcrumb-back-btn:hover {
  background: #edf2ef;
  color: #006430;
}

.folder-accent-icon {
  color: #1c7c54;
}

.active-folder-title {
  color: #1e2933;
  font-size: 14px;
  font-weight: 600;
  max-width: 260px;
}

.folder-count-chip {
  padding: 2px 8px;
  border-radius: 999px;
  background: #eef3f0;
  color: #586860;
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
}

.primary-action-btn {
  background: #006430;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 500;
  padding: 5px 13px;
  border-radius: 8px;
}

.secondary-action-btn {
  color: #2c3e35;
  border-color: #ced9d3;
  background: #ffffff;
  font-size: 12.5px;
  font-weight: 500;
  padding: 5px 12px;
  border-radius: 8px;
}

.subtle-icon-btn {
  color: #617069;
}

/* Upload Review Modal */
.upload-modal {
  width: min(560px, calc(100vw - 28px));
  max-width: 560px;
  max-height: min(680px, calc(100vh - 36px));
  border-radius: 14px;
  border: 1px solid #dce5df;
  background: #ffffff;
  overflow: hidden;
}

.upload-modal-header {
  padding: 15px 20px;
  background: #ffffff;
}

.upload-modal-mark {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 10px;
  background: #eaf5ee;
  border: 1px solid #d7ebdf;
  color: #006430;
  display: grid;
  place-items: center;
}

.upload-modal-title {
  color: #1b262c;
  font-size: 15.5px;
  font-weight: 700;
}

.upload-modal-sub {
  color: #6c7a73;
  font-size: 12px;
  margin-top: 1px;
}

.staging-badge {
  padding: 2px 9px;
  border-radius: 999px;
  background: #eaf5ee;
  border: 1px solid #cde4d6;
  color: #006430;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.upload-modal-options {
  padding: 14px 20px;
  background: #f8faf9;
}

.upload-target-banner {
  padding: 9px 12px;
  background: #ffffff;
  border: 1px solid #dde6e0;
  border-radius: 9px;
}

.target-pill {
  padding: 2px 8px;
  border-radius: 999px;
  background: #eaf5ee;
  color: #006430;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.upload-modal-list {
  flex: 1 1 auto;
  min-height: 0;
  padding: 14px 20px;
  background: #ffffff;
}

.upload-file-row {
  padding: 8px 10px;
  background: #fafcfb;
  border: 1px solid #e2e8e4;
  border-radius: 10px;
}

.upload-file-thumb {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 7px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #dce4df;
}

.upload-file-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pdf-thumb {
  width: 100%;
  height: 100%;
  background: #fdf6f6;
}

.upload-name-field :deep(.q-field__control) {
  height: 32px;
  min-height: 32px;
  border-radius: 6px;
}

.upload-file-meta {
  color: #76847d;
  font-size: 11px;
  margin-top: 3px;
}

.upload-add-more-row {
  width: 100%;
  padding: 9px 12px;
  border: 1.5px dashed #c4d3ca;
  border-radius: 9px;
  background: #f8faf9;
  color: #3f5349;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.upload-add-more-row:hover {
  border-color: #1c7c54;
  color: #006430;
  background: #f1f8f4;
}

.upload-modal-footer {
  padding: 12px 20px;
  background: #fafcfb;
}

/* Gallery Body */
.gallery-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 18px 22px 24px;
  background: #f8faf9;
}

.section-eyebrow {
  color: #6a7971;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.select-toggle-btn {
  color: #3d5248;
  font-size: 12px;
}

/* Categories Grid (fills full row width, up to 4-across on desktop) */
.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}

@media (max-width: 560px) {
  .categories-grid {
    grid-template-columns: 1fr;
  }
}

.category-card {
  border-radius: 12px;
}

.category-collage {
  height: 210px;
  padding: 8px;
  gap: 6px;
  background: #f3f6f4;
}

.category-collage.collage-count-1 {
  grid-template-columns: 1fr;
  grid-template-rows: 1fr;
}

.category-collage.collage-count-2 {
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr;
}

.category-collage.collage-count-3 {
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
}

.category-collage.collage-count-3 > .collage-cell:first-child {
  grid-row: 1 / 3;
}

.category-collage.collage-count-4 {
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
}

.category-collage .collage-cell img {
  object-position: top center;
}

.collage-doc-fallback,
.collage-pdf-preview {
  width: 100%;
  height: 100%;
  background: #fcfdfd;
}

.collage-pdf-label {
  font-size: 9.5px;
  font-weight: 700;
  color: #b71c1c;
  margin-top: 2px;
}

.collage-empty-circle {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e2e8e4;
  color: #6f8077;
  display: grid;
  place-items: center;
  margin-bottom: 4px;
}

.category-solid-badge {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  color: #ffffff;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.cat-badge-green {
  background: #16a34a;
}

.cat-badge-blue {
  background: #0284c7;
}

.cat-badge-indigo {
  background: #4f46e5;
}

.cat-badge-amber {
  background: #d97706;
}

.category-chevron {
  color: #8f9e96;
  flex-shrink: 0;
  transition:
    transform 0.15s ease,
    color 0.15s ease;
}

.category-card:hover .category-chevron {
  color: #006430;
  transform: translateX(2px);
}

/* Folders Grid */
.folders-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(248px, 1fr));
  gap: 14px;
}

.folder-card {
  background: #ffffff;
  border: 1px solid #e2e8e4;
  border-radius: 11px;
  overflow: hidden;
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease,
    transform 0.16s ease;
}

.folder-card:hover {
  border-color: #bdd0c5;
  box-shadow: 0 6px 18px rgba(18, 40, 28, 0.06);
  transform: translateY(-1px);
}

.folder-collage {
  height: 126px;
  padding: 8px;
  background: #f1f5f3;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 5px;
  border-bottom: 1px solid #eaeff0;
}

.collage-cell {
  border-radius: 5px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #e3e9e5;
  display: grid;
  place-items: center;
}

.collage-cell.empty-cell {
  background: #e9efec;
  border-color: transparent;
}

.collage-cell img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.collage-empty {
  grid-column: 1 / -1;
  grid-row: 1 / -1;
  color: #8b9a92;
  font-size: 11.5px;
  gap: 4px;
}

.folder-footer {
  padding: 10px 10px 10px 12px;
}

.folder-badge-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #ebf5ef;
  color: #1c7c54;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.folder-name {
  color: #1e2933;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
}

.folder-meta {
  color: #78867f;
  font-size: 11.5px;
  margin-top: 1px;
}

/* Images Gallery Grid */
.images-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(186px, 1fr));
  gap: 14px;
}

.image-card {
  background: #ffffff;
  border: 1px solid #e2e8e4;
  border-radius: 10px;
  overflow: hidden;
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease;
}

.image-card:hover {
  border-color: #c1d3c9;
  box-shadow: 0 5px 15px rgba(18, 40, 28, 0.05);
}

.image-card.is-selected {
  border-color: #006430;
  box-shadow: 0 0 0 1px #006430;
}

.image-frame {
  position: relative;
  aspect-ratio: 4 / 3;
  background: #eef2ef;
  overflow: hidden;
  cursor: pointer;
}

.image-frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.22s ease;
}

.image-card:hover .image-frame img {
  transform: scale(1.02);
}

.file-fallback {
  width: 100%;
  height: 100%;
  background: #f9f6f6;
}

.file-fallback-ext {
  font-size: 11px;
  color: #7c6969;
  margin-top: 4px;
  font-weight: 500;
}

/* Card Selection & Hover Controls */
.card-check {
  position: absolute;
  top: 8px;
  left: 8px;
  width: 26px;
  height: 26px;
  border-radius: 6px;
  border: none;
  background: rgba(255, 255, 255, 0.9);
  color: #5b6b63;
  display: grid;
  place-items: center;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.15s ease;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.image-card:hover .card-check,
.card-check.checked {
  opacity: 1;
}

.card-check.checked {
  background: #006430;
  color: #ffffff;
}

.card-hover-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.image-card:hover .card-hover-actions {
  opacity: 1;
}

.hover-icon-btn {
  width: 27px;
  height: 27px;
  border-radius: 6px;
  border: none;
  background: rgba(255, 255, 255, 0.92);
  color: #2b3a33;
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.hover-icon-btn:hover {
  background: #ffffff;
  color: #006430;
}

.image-meta {
  padding: 9px 11px 10px;
  border-top: 1px solid #eff3f0;
}

.image-title {
  color: #202c33;
  font-size: 12.5px;
  font-weight: 550;
  line-height: 1.35;
}

.image-sub {
  color: #7c8a83;
  font-size: 11px;
  margin-top: 2px;
}

/* Add Image Tile inside Folder */
.add-image-tile {
  min-height: 184px;
  border: 1.5px dashed #c4d3ca;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.16s ease;
}

.add-image-tile:hover {
  border-color: #1c7c54;
  background: #ffffff;
}

.add-tile-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #eaf5ee;
  color: #006430;
  display: grid;
  place-items: center;
}

.add-tile-label {
  color: #24332c;
  font-size: 12.5px;
  font-weight: 600;
}

.add-tile-sub {
  color: #7b8982;
  font-size: 11px;
  margin-top: 1px;
}

/* Contextual Selection Bar */
.selection-bar {
  padding: 10px 20px;
  background: #ffffff;
  border-top: 1px solid #d5e1da;
  box-shadow: 0 -4px 16px rgba(18, 38, 28, 0.06);
}

.selection-count {
  font-size: 12.5px;
  font-weight: 600;
  color: #006430;
  background: #eaf5ee;
  padding: 3px 10px;
  border-radius: 999px;
}

.selection-primary-btn {
  background: #006430;
  color: #ffffff;
  font-size: 12px;
  font-weight: 500;
  padding: 4px 12px;
  border-radius: 7px;
}

/* Empty State */
.empty-state {
  padding: 56px 24px;
}

.empty-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
  border-radius: 12px;
  background: #ebf3ee;
  color: #4f6b5c;
  display: grid;
  place-items: center;
}

.empty-title {
  color: #25332c;
  font-size: 14.5px;
  font-weight: 600;
}

.empty-copy {
  max-width: 330px;
  margin: 5px auto 0;
  color: #74827b;
  font-size: 12.5px;
  line-height: 1.5;
}

/* Mini Dialogs (Rename / New Folder / Move) */
.mini-modal {
  width: min(400px, calc(100vw - 32px));
  border-radius: 12px;
  border: 1px solid #dfe6e2;
}

.mini-modal-title {
  color: #1e2933;
  font-size: 15px;
  font-weight: 600;
}

.mini-modal-sub {
  color: #707e77;
  font-size: 12px;
  margin-top: 3px;
}

/* Lightbox */
.lightbox-card {
  width: min(880px, calc(100vw - 32px));
  max-width: 880px;
  height: min(680px, calc(100vh - 40px));
  border-radius: 14px;
  border: 1px solid #dfe6e2;
  background: #ffffff;
  color: #1e2933;
  overflow: hidden;
  box-shadow: 0 18px 44px rgba(18, 38, 28, 0.12) !important;
}

.lightbox-header {
  padding: 13px 20px;
  background: #ffffff;
  border-bottom: 1px solid #e6ece8;
}

.lightbox-title {
  font-size: 14.5px;
  font-weight: 600;
  color: #1b262c;
}

.lightbox-sub {
  font-size: 11.5px;
  color: #6e7c75;
  margin-top: 1px;
}

.lightbox-btn {
  color: #516159;
}

.lightbox-stage {
  min-height: 0;
  padding: 22px 60px;
  background: #f3f6f4;
  overflow: hidden;
}

.lightbox-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #dfe6e2;
  box-shadow: 0 6px 20px rgba(18, 38, 28, 0.07);
}

.lightbox-pdf {
  width: 100%;
  height: 100%;
  border: 1px solid #dfe6e2;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 6px 20px rgba(18, 38, 28, 0.07);
}

.lightbox-nav {
  position: absolute;
  top: 50%;
  z-index: 2;
  transform: translateY(-50%);
  background: #ffffff;
  color: #2b3b34;
  border: 1px solid #dce5e0;
  box-shadow: 0 2px 8px rgba(18, 38, 28, 0.08);
}

.lightbox-nav:hover {
  background: #f4faf6;
  border-color: #1c7c54;
  color: #006430;
}

.lightbox-nav.prev {
  left: 12px;
}

.lightbox-nav.next {
  right: 12px;
}

.clean-menu {
  border-radius: 9px;
  border: 1px solid #e1e8e4;
  box-shadow: 0 8px 24px rgba(18, 38, 28, 0.1);
}

/* Subtle Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.16s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active,
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.18s ease;
}
.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
