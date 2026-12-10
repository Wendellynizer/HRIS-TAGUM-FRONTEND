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
        ref="fileInputRef"
        type="file"
        multiple
        accept="image/*,.pdf"
        class="hidden-file-input"
        @change="onFileInputChange"
      />

      <!-- Drag & Drop Overlay -->
      <transition name="fade">
        <div v-if="isDraggingFiles" class="drop-overlay column items-center justify-center">
          <div class="drop-overlay-box text-center">
            <q-icon name="cloud_upload" size="36px" color="primary" />
            <div class="drop-overlay-title q-mt-sm">
              {{
                activeFolder
                  ? `Drop images to add to "${activeFolder.name}"`
                  : 'Drop images to upload'
              }}
            </div>
            <div class="drop-overlay-sub">
              Upload individually or group multiple images into a folder
            </div>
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
            <span v-if="usingSampleData" class="sample-pill">Sample Preview</span>
          </div>
          <div class="dialog-subtitle ellipsis">
            {{ employeeName || 'Employee Record' }}
            <span class="meta-dot">·</span>
            <span>{{ folders.length }} {{ folders.length === 1 ? 'folder' : 'folders' }}</span>
            <span class="meta-dot">·</span>
            <span>
              {{ documents.length }} {{ documents.length === 1 ? 'document' : 'documents' }}
            </span>
          </div>
        </div>

        <q-btn
          v-close-popup
          flat
          round
          dense
          icon="close"
          class="close-button"
          aria-label="Close documents"
        />
      </q-card-section>

      <q-separator color="grey-3" />

      <!-- Subheader / Navigation & Actions Toolbar -->
      <div class="gallery-toolbar row items-center justify-between q-gutter-y-xs">
        <!-- Left: Breadcrumb / Folder Header -->
        <div class="row items-center no-wrap col-grow overflow-hidden q-pr-sm">
          <template v-if="activeFolder">
            <q-btn
              flat
              dense
              no-caps
              icon="arrow_back"
              label="All Documents"
              class="breadcrumb-back-btn"
              @click="closeFolder"
            />
            <q-icon name="chevron_right" size="18px" class="text-grey-5 q-mx-xs" />
            <div class="row items-center no-wrap overflow-hidden">
              <q-icon name="folder" size="18px" class="folder-accent-icon q-mr-xs" />
              <span class="active-folder-title ellipsis">{{ activeFolder.name }}</span>
              <q-btn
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
              <span class="folder-count-chip q-ml-xs">
                {{ activeFolderDocuments.length }}
                {{ activeFolderDocuments.length === 1 ? 'item' : 'items' }}
              </span>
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
          <template v-if="activeFolder">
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
                <q-list dense style="min-width: 190px">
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

          <template v-else>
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
              label="Upload Images"
              class="primary-action-btn"
              @click="triggerFilePicker('auto')"
            />
          </template>
        </div>
      </div>

      <q-separator color="grey-3" />

      <!-- Upload Staging Panel (Individual OR Bulk -> Save as Folder) -->
      <transition name="slide-down">
        <div v-if="stagedFiles.length" class="staging-panel">
          <div class="row items-center justify-between q-mb-sm q-gutter-y-xs">
            <div class="row items-center q-gutter-x-sm">
              <span class="staging-badge">
                {{ stagedFiles.length }} {{ stagedFiles.length === 1 ? 'file' : 'files' }} ready
              </span>
              <span class="staging-hint">Review names or save together as a folder</span>
            </div>

            <!-- Save Mode Selector -->
            <div class="row items-center q-gutter-x-xs">
              <button
                v-if="!activeFolder"
                type="button"
                class="mode-pill"
                :class="{ active: uploadMode === 'individual' }"
                @click="uploadMode = 'individual'"
              >
                Individual
              </button>
              <button
                v-if="activeFolder"
                type="button"
                class="mode-pill"
                :class="{ active: uploadMode === 'current-folder' }"
                @click="uploadMode = 'current-folder'"
              >
                Into "{{ activeFolder.name }}"
              </button>
              <button
                type="button"
                class="mode-pill"
                :class="{ active: uploadMode === 'new-folder' }"
                @click="uploadMode = 'new-folder'"
              >
                Save as New Folder
              </button>
              <button
                v-if="!activeFolder && folders.length"
                type="button"
                class="mode-pill"
                :class="{ active: uploadMode === 'existing-folder' }"
                @click="selectExistingFolderMode"
              >
                Existing Folder
              </button>
            </div>
          </div>

          <!-- Folder Destination Inputs when applicable -->
          <div v-if="uploadMode === 'new-folder'" class="row items-center q-mb-sm">
            <q-input
              v-model="stagedFolderName"
              dense
              outlined
              placeholder="Enter folder name (e.g. Clearances & IDs 2026)"
              class="col-12 col-sm-7 staging-folder-input"
              @keyup.enter="commitStagedUpload"
            >
              <template #prepend>
                <q-icon name="folder" size="18px" class="folder-accent-icon" />
              </template>
            </q-input>
          </div>

          <div
            v-else-if="uploadMode === 'existing-folder' && folders.length"
            class="row items-center q-mb-sm"
          >
            <q-select
              v-model="stagedTargetFolderId"
              :options="folderSelectOptions"
              emit-value
              map-options
              dense
              outlined
              options-dense
              class="col-12 col-sm-7 staging-folder-input"
            >
              <template #prepend>
                <q-icon name="folder_open" size="18px" class="folder-accent-icon" />
              </template>
            </q-select>
          </div>

          <!-- Horizontal Staged Thumbnails Strip -->
          <div class="staged-strip row no-wrap q-gutter-x-sm">
            <div v-for="item in stagedFiles" :key="item.tempId" class="staged-item">
              <div class="staged-thumb-wrap">
                <img v-if="item.isImage" :src="item.previewUrl" :alt="item.title" />
                <div v-else class="pdf-thumb column items-center justify-center">
                  <q-icon name="picture_as_pdf" size="26px" color="negative" />
                  <span class="pdf-tag">PDF</span>
                </div>
                <button
                  type="button"
                  class="staged-remove-btn"
                  aria-label="Remove staged file"
                  @click="removeStagedFile(item.tempId)"
                >
                  <q-icon name="close" size="13px" />
                </button>
              </div>
              <input
                v-model="item.title"
                type="text"
                class="staged-name-input"
                placeholder="Document name"
                :title="item.title"
              />
            </div>

            <button
              type="button"
              class="staged-add-more column items-center justify-center"
              @click="triggerFilePicker('append')"
            >
              <q-icon name="add" size="20px" />
              <span>Add more</span>
            </button>
          </div>

          <!-- Commit / Cancel Footer -->
          <div class="row items-center justify-end q-gutter-x-sm q-mt-sm">
            <q-btn
              flat
              dense
              no-caps
              label="Cancel"
              class="text-grey-7"
              :disable="uploading"
              @click="clearStagedFiles"
            />
            <q-btn
              unelevated
              dense
              no-caps
              :loading="uploading"
              :icon="uploadMode === 'new-folder' ? 'create_new_folder' : 'check'"
              :label="commitUploadButtonLabel"
              class="primary-action-btn"
              @click="commitStagedUpload"
            />
          </div>
        </div>
      </transition>

      <!-- Main Gallery Scroll Body -->
      <q-card-section class="gallery-body col scroll relative-position">
        <q-inner-loading :showing="loading">
          <q-spinner color="primary" size="30px" />
        </q-inner-loading>

        <!-- VIEW 1: INSIDE AN OPEN FOLDER -->
        <template v-if="activeFolder">
          <div v-if="activeFolderDocuments.length" class="section-block">
            <div class="section-header row items-center justify-between q-mb-sm">
              <div class="section-eyebrow">
                FOLDER CONTENTS · {{ formatSize(folderTotalSize(activeFolder.id)) }}
              </div>
              <q-btn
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
                  <div class="card-hover-actions row items-center no-wrap" @click.stop>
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
                        <q-list dense style="min-width: 195px">
                          <q-item clickable @click="openLightbox(activeFolderDocuments, index)">
                            <q-item-section avatar>
                              <q-icon name="open_in_full" size="17px" />
                            </q-item-section>
                            <q-item-section>View image</q-item-section>
                          </q-item>
                          <q-item clickable @click="openRenameDocument(doc)">
                            <q-item-section avatar>
                              <q-icon name="drive_file_rename_outline" size="17px" />
                            </q-item-section>
                            <q-item-section>Rename</q-item-section>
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
                    @dblclick="openRenameDocument(doc)"
                  >
                    {{ doc.document_name }}
                  </div>
                  <div class="image-sub ellipsis">
                    {{ formatSize(doc.size) }}
                    <template v-if="doc.uploaded_at"> · {{ doc.uploaded_at }}</template>
                  </div>
                </div>
              </div>

              <!-- Quick Add Tile Inside Folder -->
              <button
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
              Upload single or multiple images directly into “{{ activeFolder.name }}”.
            </div>
            <q-btn
              unelevated
              dense
              no-caps
              icon="add_photo_alternate"
              label="Add Images to Folder"
              class="primary-action-btn q-mt-md"
              @click="triggerFilePicker('current-folder')"
            />
          </div>
        </template>

        <!-- VIEW 2: ROOT GALLERY (FOLDERS + INDIVIDUAL IMAGES) -->
        <template v-else>
          <template v-if="filteredFolders.length || filteredRootDocuments.length">
            <!-- Folders Section -->
            <div v-if="filteredFolders.length" class="section-block q-mb-lg">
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
                            isImageDoc(folderPreviewDocs(folder.id)[slot - 1])
                          "
                          :src="folderPreviewDocs(folder.id)[slot - 1].url"
                          :alt="folderPreviewDocs(folder.id)[slot - 1].document_name"
                          loading="lazy"
                        />
                        <q-icon
                          v-else-if="folderPreviewDocs(folder.id)[slot - 1]"
                          name="picture_as_pdf"
                          size="20px"
                          color="negative"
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
                        <q-list dense style="min-width: 190px">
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

            <!-- Individual / Ungrouped Images Section -->
            <div v-if="filteredRootDocuments.length" class="section-block">
              <div class="section-header row items-center justify-between q-mb-sm">
                <div class="section-eyebrow">
                  INDIVIDUAL DOCUMENTS ({{ filteredRootDocuments.length }})
                </div>
                <q-btn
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
                    <div class="card-hover-actions row items-center no-wrap" @click.stop>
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
                          <q-list dense style="min-width: 195px">
                            <q-item clickable @click="openLightbox(filteredRootDocuments, index)">
                              <q-item-section avatar>
                                <q-icon name="open_in_full" size="17px" />
                              </q-item-section>
                              <q-item-section>View image</q-item-section>
                            </q-item>
                            <q-item clickable @click="openRenameDocument(doc)">
                              <q-item-section avatar>
                                <q-icon name="drive_file_rename_outline" size="17px" />
                              </q-item-section>
                              <q-item-section>Rename</q-item-section>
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
                      @dblclick="openRenameDocument(doc)"
                    >
                      {{ doc.document_name }}
                    </div>
                    <div class="image-sub ellipsis">
                      {{ formatSize(doc.size) }}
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
                  ? 'Try a different folder or document keyword.'
                  : 'Upload individual images or bulk-upload scans and save them together as a folder.'
              }}
            </div>
            <div v-if="!searchQuery" class="row justify-center q-gutter-x-sm q-mt-md">
              <q-btn
                outline
                dense
                no-caps
                icon="create_new_folder"
                label="New Folder"
                class="secondary-action-btn"
                @click="openCreateFolderDialog()"
              />
              <q-btn
                unelevated
                dense
                no-caps
                icon="upload"
                label="Upload Images"
                class="primary-action-btn"
                @click="triggerFilePicker('auto')"
              />
            </div>
          </div>
        </template>
      </q-card-section>

      <!-- Contextual Selection Action Bar (Group / Move / Remove / Delete) -->
      <transition name="slide-up">
        <div v-if="selectedIds.length" class="selection-bar row items-center justify-between">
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
            :disable="!moveModal.targetFolderId"
            class="primary-action-btn"
            @click="submitMoveToFolder"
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
              aria-label="Download"
            >
              <q-tooltip>Download</q-tooltip>
            </q-btn>
            <q-btn
              v-if="currentLightboxDoc.folder_id"
              flat
              round
              dense
              icon="reply"
              class="lightbox-btn"
              aria-label="Remove from folder"
              @click="removeLightboxDocFromFolder"
            >
              <q-tooltip>Remove from folder</q-tooltip>
            </q-btn>
            <q-btn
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
          <div v-else class="column items-center text-grey-9">
            <q-icon name="picture_as_pdf" size="56px" color="negative" />
            <div class="q-mt-sm text-subtitle2">{{ currentLightboxDoc.document_name }}</div>
            <q-btn
              outline
              no-caps
              color="primary"
              label="Open PDF"
              class="q-mt-md bg-white"
              :href="currentLightboxDoc.url"
              target="_blank"
            />
          </div>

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
import employeeProfileService from '@/services/employeeProfileService'
import { createSampleEmployeeDocuments } from '@/utils/employeeDocumentsSample'

const props = defineProps({
  modelValue: Boolean,
  profileId: {
    type: [String, Number],
    default: null,
  },
  employeeName: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue'])
const $q = useQuasar()

// Session cache per employee so sample & newly uploaded folders persist smoothly across dialog opens
const sessionStore = new Map()

const dialogOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const fileInputRef = ref(null)
const pickerIntent = ref('auto')
const directTargetFolderId = ref(null)

const loading = ref(false)
const uploading = ref(false)
const usingSampleData = ref(false)
const isDraggingFiles = ref(false)
let dragDepth = 0

const folders = ref([])
const documents = ref([])
const activeFolderId = ref(null)
const searchQuery = ref('')
const selectedIds = ref([])

// Upload staging state
const stagedFiles = ref([])
const uploadMode = ref('individual') // 'individual' | 'new-folder' | 'existing-folder' | 'current-folder'
const stagedFolderName = ref('')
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
})

const moveModal = reactive({
  open: false,
  docIds: [],
  targetFolderId: null,
})

const lightbox = reactive({
  open: false,
  list: [],
  index: 0,
})

const cacheKey = computed(() => String(props.profileId ?? props.employeeName ?? 'default'))

const activeFolder = computed(
  () => folders.value.find((folder) => folder.id === activeFolderId.value) || null,
)

const activeFolderDocuments = computed(() =>
  documents.value.filter((doc) => doc.folder_id === activeFolderId.value),
)

const normalizedQuery = computed(() => (searchQuery.value || '').trim().toLowerCase())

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

const visibleSelectableDocs = computed(() =>
  activeFolder.value ? activeFolderDocuments.value : filteredRootDocuments.value,
)

const allVisibleSelected = computed(
  () =>
    visibleSelectableDocs.value.length > 0 &&
    visibleSelectableDocs.value.every((doc) => selectedIds.value.includes(doc.id)),
)

const folderSelectOptions = computed(() =>
  folders.value.map((folder) => ({
    label: `${folder.name} (${folderDocs(folder.id).length})`,
    value: folder.id,
  })),
)

const otherFoldersForActive = computed(() =>
  folders.value.filter((folder) => folder.id !== activeFolderId.value),
)

const availableMoveFolders = computed(() =>
  activeFolder.value ? otherFoldersForActive.value : folders.value,
)

const moveFolderOptions = computed(() =>
  availableMoveFolders.value.map((folder) => ({
    label: `${folder.name} (${folderDocs(folder.id).length})`,
    value: folder.id,
  })),
)

const currentLightboxDoc = computed(() => lightbox.list[lightbox.index] || null)

const commitUploadButtonLabel = computed(() => {
  const count = stagedFiles.value.length
  const noun = count === 1 ? 'Image' : 'Images'
  if (uploadMode.value === 'new-folder') {
    return `Save Folder (${count})`
  }
  if (uploadMode.value === 'current-folder' || uploadMode.value === 'existing-folder') {
    return `Add ${count} ${noun} to Folder`
  }
  return `Upload ${count} ${noun}`
})

function syncToSession() {
  sessionStore.set(cacheKey.value, {
    folders: folders.value,
    documents: documents.value,
    usingSampleData: usingSampleData.value,
  })
}

async function initializeGallery() {
  activeFolderId.value = null
  searchQuery.value = ''
  selectedIds.value = []

  if (sessionStore.has(cacheKey.value)) {
    const cached = sessionStore.get(cacheKey.value)
    folders.value = cached.folders
    documents.value = cached.documents
    usingSampleData.value = cached.usingSampleData
    return
  }

  loading.value = true
  try {
    if (props.profileId) {
      const response = await employeeProfileService.listDocuments(props.profileId)
      const apiDocs = response.data?.data || []
      const apiFolders = response.data?.folders || []

      if (apiDocs.length || apiFolders.length) {
        folders.value = apiFolders
        documents.value = apiDocs.map((doc) => ({
          ...doc,
          folder_id: doc.folder_id ?? null,
        }))
        usingSampleData.value = false
        syncToSession()
        return
      }
    }
    seedSampleData()
  } catch {
    // Backend endpoint is not built yet — load clean realistic sample data smoothly
    seedSampleData()
  } finally {
    loading.value = false
  }
}

function seedSampleData() {
  const sample = createSampleEmployeeDocuments(props.employeeName)
  folders.value = sample.folders
  documents.value = sample.documents
  usingSampleData.value = true
  syncToSession()
}

function resetTransientState() {
  clearStagedFiles()
  selectedIds.value = []
  searchQuery.value = ''
  isDraggingFiles.value = false
  dragDepth = 0
}

function folderDocs(folderId) {
  return documents.value.filter((doc) => doc.folder_id === folderId)
}

function folderPreviewDocs(folderId) {
  return folderDocs(folderId).slice(0, 4)
}

function folderTotalSize(folderId) {
  return folderDocs(folderId).reduce((sum, doc) => sum + (Number(doc.size) || 0), 0)
}

function openFolder(folderId) {
  activeFolderId.value = folderId
  selectedIds.value = []
  searchQuery.value = ''
  if (stagedFiles.value.length) {
    uploadMode.value = 'current-folder'
  }
}

function closeFolder() {
  activeFolderId.value = null
  selectedIds.value = []
  if (stagedFiles.value.length && uploadMode.value === 'current-folder') {
    uploadMode.value = stagedFiles.value.length > 1 ? 'new-folder' : 'individual'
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
  pickerIntent.value = intent
  if (intent !== 'direct-folder') {
    directTargetFolderId.value = null
  }
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
    fileInputRef.value.click()
  }
}

function addImagesDirectlyToFolder(folderId) {
  directTargetFolderId.value = folderId
  pickerIntent.value = 'direct-folder'
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
    fileInputRef.value.click()
  }
}

function onFileInputChange(event) {
  const files = Array.from(event.target.files || [])
  if (!files.length) return
  stageIncomingFiles(files, pickerIntent.value)
}

function onDragEnter() {
  dragDepth += 1
  isDraggingFiles.value = true
}

function onDragOver() {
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
  const files = Array.from(event.dataTransfer?.files || []).filter(
    (file) => file.type.startsWith('image/') || file.type === 'application/pdf',
  )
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
    isImage: file.type.startsWith('image/'),
    previewUrl: URL.createObjectURL(file),
  }))

  const wasEmpty = stagedFiles.value.length === 0
  stagedFiles.value = [...stagedFiles.value, ...newItems]

  if (intent === 'direct-folder' && directTargetFolderId.value) {
    uploadMode.value = 'existing-folder'
    stagedTargetFolderId.value = directTargetFolderId.value
    return
  }

  if (activeFolder.value) {
    uploadMode.value = 'current-folder'
    return
  }

  if (wasEmpty && intent !== 'append') {
    if (stagedFiles.value.length > 1) {
      uploadMode.value = 'new-folder'
      if (!stagedFolderName.value.trim()) {
        stagedFolderName.value = suggestFolderName(stagedFiles.value)
      }
    } else {
      uploadMode.value = 'individual'
    }
  } else if (stagedFiles.value.length > 1 && uploadMode.value === 'individual' && wasEmpty) {
    uploadMode.value = 'new-folder'
  }
}

function suggestFolderName(items) {
  const first = items[0]?.title || 'Uploaded Documents'
  const cleaned = first.replace(/[-_ ]*(page|scan|img|p)?[-_ ]*\d+$/i, '').trim()
  return cleaned.length >= 4 ? cleaned : `Uploaded Batch (${formatTodayLabel()})`
}

function selectExistingFolderMode() {
  uploadMode.value = 'existing-folder'
  if (!stagedTargetFolderId.value && folders.value.length) {
    stagedTargetFolderId.value = folders.value[0].id
  }
}

function removeStagedFile(tempId) {
  const idx = stagedFiles.value.findIndex((item) => item.tempId === tempId)
  if (idx === -1) return
  URL.revokeObjectURL(stagedFiles.value[idx].previewUrl)
  stagedFiles.value.splice(idx, 1)
}

function clearStagedFiles() {
  stagedFiles.value.forEach((item) => {
    // Only revoke if not committed
    if (!item.committed && item.previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(item.previewUrl)
    }
  })
  stagedFiles.value = []
  stagedFolderName.value = ''
  directTargetFolderId.value = null
}

async function commitStagedUpload() {
  if (!stagedFiles.value.length) return

  let destinationFolderId = null
  let createdFolder = null

  if (uploadMode.value === 'new-folder') {
    const folderTitle =
      stagedFolderName.value.trim() || `Document Folder (${folders.value.length + 1})`
    createdFolder = {
      id: `folder-${Date.now()}`,
      name: folderTitle,
      updated_at: formatTodayLabel(),
    }
    folders.value = [createdFolder, ...folders.value]
    destinationFolderId = createdFolder.id
  } else if (uploadMode.value === 'current-folder' && activeFolder.value) {
    destinationFolderId = activeFolder.value.id
  } else if (uploadMode.value === 'existing-folder') {
    destinationFolderId = stagedTargetFolderId.value || folders.value[0]?.id || null
  }

  uploading.value = true
  try {
    let createdDocs = []

    // Attempt backend upload if available, gracefully fall back to local preview records
    if (props.profileId && !usingSampleData.value) {
      try {
        const payload = new FormData()
        stagedFiles.value.forEach((item) => {
          payload.append('documents[]', item.file)
          payload.append('document_names[]', item.title.trim() || item.originalName)
        })
        if (destinationFolderId) {
          payload.append('folder_id', destinationFolderId)
        }
        const response = await employeeProfileService.uploadDocuments(props.profileId, payload)
        const apiData = response.data?.data || []
        if (apiData.length) {
          createdDocs = apiData.map((doc) => ({
            ...doc,
            folder_id: doc.folder_id ?? destinationFolderId,
          }))
        }
      } catch {
        // Fallback to local object URLs while backend is not built
      }
    }

    if (!createdDocs.length) {
      createdDocs = stagedFiles.value.map((item, idx) => {
        item.committed = true
        return {
          id: `doc-${Date.now()}-${idx}`,
          folder_id: destinationFolderId,
          document_name: item.title.trim() || stripExtension(item.originalName),
          original_name: item.originalName,
          mime_type: item.mimeType,
          size: item.size,
          uploaded_at: formatTodayLabel(),
          url: item.previewUrl,
          is_local: true,
        }
      })
    }

    documents.value = [...createdDocs, ...documents.value]
    syncToSession()

    const uploadedCount = createdDocs.length
    clearStagedFiles()

    if (createdFolder) {
      $q.notify({
        type: 'positive',
        message: `Saved ${uploadedCount} ${uploadedCount === 1 ? 'image' : 'images'} into "${createdFolder.name}"`,
        position: 'top',
      })
    } else if (destinationFolderId) {
      const target = folders.value.find((f) => f.id === destinationFolderId)
      $q.notify({
        type: 'positive',
        message: `Added ${uploadedCount} ${uploadedCount === 1 ? 'image' : 'images'} to "${target?.name || 'folder'}"`,
        position: 'top',
      })
    } else {
      $q.notify({
        type: 'positive',
        message: `Uploaded ${uploadedCount} ${uploadedCount === 1 ? 'document' : 'documents'}`,
        position: 'top',
      })
    }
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

// Renaming (Preserves employeeProfileService.renameDocument + Folder rename)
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
      const folder = folders.value.find((item) => item.id === renameModal.targetId)
      if (folder) {
        folder.name = newName
      }
      syncToSession()
      renameModal.open = false
      $q.notify({ type: 'positive', message: 'Folder renamed', position: 'top' })
      return
    }

    const doc = documents.value.find((item) => item.id === renameModal.targetId)
    if (!doc) return

    if (props.profileId && !doc.is_sample && !doc.is_local) {
      try {
        await employeeProfileService.renameDocument(props.profileId, doc.id, {
          document_name: newName,
        })
      } catch {
        // Fallback smoothly when backend endpoint is unavailable
      }
    }

    doc.document_name = newName
    syncToSession()
    renameModal.open = false
    $q.notify({ type: 'positive', message: 'Document renamed', position: 'top' })
  } finally {
    renameModal.saving = false
  }
}

// Folder Creation & Grouping
function openCreateFolderDialog(docIds = []) {
  folderModal.docIds = docIds
  folderModal.name = ''
  folderModal.open = true
}

function submitCreateFolder() {
  const trimmed = folderModal.name?.trim()
  if (!trimmed) return

  const newFolder = {
    id: `folder-${Date.now()}`,
    name: trimmed,
    updated_at: formatTodayLabel(),
  }
  folders.value = [newFolder, ...folders.value]

  if (folderModal.docIds.length) {
    const idSet = new Set(folderModal.docIds)
    documents.value.forEach((doc) => {
      if (idSet.has(doc.id)) {
        doc.folder_id = newFolder.id
      }
    })
    selectedIds.value = selectedIds.value.filter((id) => !idSet.has(id))
    $q.notify({
      type: 'positive',
      message: `Grouped ${folderModal.docIds.length} ${folderModal.docIds.length === 1 ? 'item' : 'items'} into "${trimmed}"`,
      position: 'top',
    })
  } else {
    $q.notify({
      type: 'positive',
      message: `Folder "${trimmed}" created`,
      position: 'top',
    })
  }

  syncToSession()
  folderModal.open = false
}

// Move to Existing Folder & Remove from Folder
function openMoveDialog(docIds = []) {
  if (!availableMoveFolders.value.length) return
  moveModal.docIds = docIds
  moveModal.targetFolderId = availableMoveFolders.value[0]?.id || null
  moveModal.open = true
}

function submitMoveToFolder() {
  if (!moveModal.targetFolderId || !moveModal.docIds.length) return
  const target = folders.value.find((f) => f.id === moveModal.targetFolderId)
  const idSet = new Set(moveModal.docIds)

  documents.value.forEach((doc) => {
    if (idSet.has(doc.id)) {
      doc.folder_id = moveModal.targetFolderId
    }
  })

  selectedIds.value = selectedIds.value.filter((id) => !idSet.has(id))
  syncToSession()
  moveModal.open = false

  $q.notify({
    type: 'positive',
    message: `Moved to "${target?.name || 'folder'}"`,
    position: 'top',
  })
}

function removeDocumentsFromFolder(docIds = []) {
  if (!docIds.length) return
  const idSet = new Set(docIds)
  documents.value.forEach((doc) => {
    if (idSet.has(doc.id)) {
      doc.folder_id = null
    }
  })
  selectedIds.value = selectedIds.value.filter((id) => !idSet.has(id))
  syncToSession()

  $q.notify({
    type: 'positive',
    message:
      docIds.length === 1
        ? 'Removed from folder (kept in individual documents)'
        : `Removed ${docIds.length} items from folder`,
    position: 'top',
  })
}

function ungroupFolder(folder) {
  const count = folderDocs(folder.id).length
  documents.value.forEach((doc) => {
    if (doc.folder_id === folder.id) {
      doc.folder_id = null
    }
  })
  folders.value = folders.value.filter((item) => item.id !== folder.id)
  if (activeFolderId.value === folder.id) {
    activeFolderId.value = null
  }
  selectedIds.value = []
  syncToSession()

  $q.notify({
    type: 'positive',
    message: `Ungrouped "${folder.name}" (${count} ${count === 1 ? 'image' : 'images'} moved to main gallery)`,
    position: 'top',
  })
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
  }).onOk(() => {
    documents.value = documents.value.filter((doc) => doc.folder_id !== folder.id)
    folders.value = folders.value.filter((item) => item.id !== folder.id)
    if (activeFolderId.value === folder.id) {
      activeFolderId.value = null
    }
    selectedIds.value = []
    syncToSession()
    $q.notify({ type: 'positive', message: `Deleted folder "${folder.name}"`, position: 'top' })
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
    const idSet = new Set(docIds)

    for (const doc of documents.value.filter((item) => idSet.has(item.id))) {
      if (props.profileId && !doc.is_sample && !doc.is_local) {
        try {
          await employeeProfileService.deleteDocument(props.profileId, doc.id)
        } catch {
          // Proceed locally while backend is unavailable
        }
      }
    }

    documents.value = documents.value.filter((item) => !idSet.has(item.id))
    selectedIds.value = selectedIds.value.filter((id) => !idSet.has(id))
    syncToSession()

    $q.notify({
      type: 'positive',
      message: docIds.length === 1 ? 'Document deleted' : `${docIds.length} documents deleted`,
      position: 'top',
    })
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

function removeLightboxDocFromFolder() {
  const doc = currentLightboxDoc.value
  if (!doc) return
  removeDocumentsFromFolder([doc.id])
  if (activeFolder.value) {
    lightbox.list.splice(lightbox.index, 1)
    if (!lightbox.list.length) {
      lightbox.open = false
    } else if (lightbox.index >= lightbox.list.length) {
      lightbox.index = lightbox.list.length - 1
    }
  }
}

function deleteLightboxDoc() {
  const doc = currentLightboxDoc.value
  if (!doc) return
  $q.dialog({
    title: 'Delete document?',
    message: `Remove “${doc.document_name}” permanently?`,
    cancel: true,
    persistent: true,
    ok: { label: 'Delete', color: 'negative', unelevated: true, noCaps: true },
  }).onOk(() => {
    documents.value = documents.value.filter((item) => item.id !== doc.id)
    selectedIds.value = selectedIds.value.filter((id) => id !== doc.id)
    lightbox.list.splice(lightbox.index, 1)
    if (!lightbox.list.length) {
      lightbox.open = false
    } else if (lightbox.index >= lightbox.list.length) {
      lightbox.index = lightbox.list.length - 1
    }
    syncToSession()
    $q.notify({ type: 'positive', message: 'Document deleted', position: 'top' })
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
  width: min(920px, calc(100vw - 28px));
  max-width: 920px;
  height: min(760px, calc(100vh - 32px));
  border: 1px solid #dfe6e2;
  border-radius: 14px;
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
  padding: 15px 22px;
  background: #ffffff;
}

.header-mark {
  width: 40px;
  height: 40px;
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
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.sample-pill {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  color: #4b6357;
  background: #eff4f1;
  border: 1px solid #dce5df;
  white-space: nowrap;
}

.dialog-subtitle {
  color: #6e7c75;
  font-size: 12px;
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
  padding: 10px 22px;
  background: #fafcfb;
  min-height: 54px;
}

.search-input {
  width: min(290px, 100%);
  background: #ffffff;
  border-radius: 8px;
}

.search-input :deep(.q-field__control) {
  height: 34px;
  border-radius: 8px;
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

/* Upload Staging Panel */
.staging-panel {
  padding: 13px 22px 14px;
  background: #f4f8f5;
  border-bottom: 1px solid #dce6e0;
}

.staging-badge {
  padding: 2px 9px;
  border-radius: 999px;
  background: #006430;
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
}

.staging-hint {
  color: #5f6f67;
  font-size: 12px;
}

.mode-pill {
  border: 1px solid #cfd9d3;
  background: #ffffff;
  color: #495951;
  font-size: 11.5px;
  font-weight: 500;
  padding: 4px 11px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.mode-pill:hover {
  border-color: #9ab3a6;
}

.mode-pill.active {
  background: #e5f2eb;
  border-color: #1c7c54;
  color: #005528;
  font-weight: 600;
}

.staging-folder-input {
  background: #ffffff;
  border-radius: 8px;
}

.staged-strip {
  overflow-x: auto;
  padding-bottom: 4px;
}

.staged-item {
  width: 116px;
  flex-shrink: 0;
}

.staged-thumb-wrap {
  position: relative;
  width: 116px;
  height: 82px;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #d8e2dc;
}

.staged-thumb-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pdf-thumb {
  width: 100%;
  height: 100%;
  background: #fbf8f8;
}

.pdf-tag {
  font-size: 10px;
  font-weight: 600;
  color: #b71c1c;
  margin-top: 2px;
}

.staged-remove-btn {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1px solid #dce4df;
  background: rgba(255, 255, 255, 0.94);
  color: #3d4d45;
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.staged-remove-btn:hover {
  background: #fdecec;
  border-color: #f3c2c2;
  color: #c62828;
}

.staged-name-input {
  width: 100%;
  margin-top: 5px;
  padding: 3px 6px;
  font-size: 11.5px;
  color: #24322b;
  background: #ffffff;
  border: 1px solid #d7e0db;
  border-radius: 5px;
  outline: none;
}

.staged-name-input:focus {
  border-color: #1c7c54;
}

.staged-add-more {
  width: 96px;
  height: 82px;
  flex-shrink: 0;
  border: 1px dashed #b7c7be;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.65);
  color: #4f6158;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.staged-add-more:hover {
  border-color: #1c7c54;
  color: #006430;
  background: #ffffff;
}

/* Gallery Body */
.gallery-body {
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

.lightbox-nav {
  position: absolute;
  top: 50%;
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
