<template>
  <div class="supporting-docs-pane no-uppercase column no-wrap relative-position">
    <!-- Top Header Bar -->
    <div class="pane-header row items-center justify-between no-wrap">
      <div class="row items-center no-wrap overflow-hidden q-gutter-x-xs">
        <div class="pane-header-icon">
          <q-icon name="folder_special" size="16px" />
        </div>
        <span class="pane-header-title ellipsis">Supporting Documents</span>
        <span v-if="currentScopeCount > 0" class="pane-count-pill">
          {{ currentScopeCount }}
        </span>
      </div>

      <div class="row items-center no-wrap q-gutter-x-xs">
        <q-btn
          v-if="defaultCategory && !isOnDefaultCategory"
          flat
          dense
          no-caps
          size="sm"
          :icon="categoryIcon(defaultCategory.key_name)"
          :label="defaultCategory.name"
          class="jump-default-btn"
          @click="resetToDefaultCategory"
        >
          <q-tooltip>Jump back to {{ defaultCategory.name }}</q-tooltip>
        </q-btn>

        <q-btn
          flat
          round
          dense
          size="sm"
          icon="refresh"
          class="pane-icon-btn"
          :loading="loading"
          aria-label="Refresh documents"
          @click="loadGallery({ preserveSelection: true })"
        >
          <q-tooltip>Refresh documents</q-tooltip>
        </q-btn>

        <q-btn
          flat
          round
          dense
          size="sm"
          icon="close"
          class="pane-icon-btn"
          aria-label="Hide supporting documents"
          @click="emit('close')"
        >
          <q-tooltip>Hide supporting documents</q-tooltip>
        </q-btn>
      </div>
    </div>

    <!-- Interactive Breadcrumb Bar -->
    <div class="pane-breadcrumb row items-center no-wrap">
      <button
        type="button"
        class="crumb-btn"
        :class="{ 'is-current': !activeCategory && !activeFolder }"
        @click="goRoot"
      >
        <q-icon name="photo_library" size="14px" class="q-mr-xs" />
        <span>All Docs</span>
      </button>

      <template v-if="activeCategory">
        <q-icon name="chevron_right" size="16px" class="crumb-sep" />

        <div class="crumb-category-group row items-center no-wrap">
          <button
            type="button"
            class="crumb-btn crumb-btn--cat"
            :class="{ 'is-current': !activeFolder && !previewDoc }"
            @click="onCategoryCrumbClick"
          >
            <q-icon :name="categoryIcon(activeCategory.key_name)" size="14px" class="q-mr-xs" />
            <span class="crumb-ellipsis">{{ activeCategory.name }}</span>
          </button>

          <!-- 1-click quick category switcher dropdown -->
          <button
            v-if="categories.length > 1"
            type="button"
            class="crumb-dropdown-trigger"
            aria-label="Switch category"
          >
            <q-icon name="arrow_drop_down" size="16px" />
            <q-tooltip>Switch folder category</q-tooltip>
            <q-menu auto-close anchor="bottom left" self="top left" class="pane-clean-menu">
              <q-list dense style="min-width: 210px">
                <q-item-label header class="pane-menu-header">Switch Category</q-item-label>
                <q-item
                  v-for="cat in categories"
                  :key="cat.id"
                  clickable
                  :active="sameId(cat.id, activeCategoryId)"
                  active-class="pane-menu-active"
                  @click="openCategory(cat.id)"
                >
                  <q-item-section avatar style="min-width: 28px">
                    <q-icon :name="categoryIcon(cat.key_name)" size="17px" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="ellipsis">{{ cat.name }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <span class="pane-menu-count">{{ categoryCount(cat.id) }}</span>
                  </q-item-section>
                </q-item>
                <q-separator class="q-my-xs" />
                <q-item clickable @click="goRoot">
                  <q-item-section avatar style="min-width: 28px">
                    <q-icon name="grid_view" size="17px" />
                  </q-item-section>
                  <q-item-section>View All Categories</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </button>
        </div>
      </template>

      <template v-if="activeFolder">
        <q-icon name="chevron_right" size="16px" class="crumb-sep" />
        <button
          type="button"
          class="crumb-btn"
          :class="{ 'is-current': !previewDoc }"
          @click="closePreview"
        >
          <q-icon name="folder" size="14px" class="folder-accent-icon q-mr-xs" />
          <span class="crumb-ellipsis">{{ activeFolder.name }}</span>
          <q-tooltip>{{ activeFolder.name }}</q-tooltip>
        </button>
      </template>

      <template v-if="previewDoc">
        <q-icon name="chevron_right" size="16px" class="crumb-sep" />
        <span class="crumb-file ellipsis">
          {{ previewDoc.document_name }}
          <q-tooltip>{{ previewDoc.document_name }}</q-tooltip>
        </span>
      </template>
    </div>

    <!-- INLINE DOCUMENT PREVIEW MODE -->
    <template v-if="previewDoc">
      <div class="preview-toolbar row items-center justify-between no-wrap">
        <div class="row items-center no-wrap overflow-hidden q-gutter-x-xs">
          <q-btn
            flat
            dense
            no-caps
            size="sm"
            icon="arrow_back"
            label="Files"
            class="preview-back-btn"
            @click="closePreview"
          />
          <span v-if="previewList.length > 1" class="preview-index-chip">
            {{ previewIndex + 1 }} / {{ previewList.length }}
          </span>
        </div>

        <div class="row items-center no-wrap q-gutter-x-xs">
          <template v-if="isImageDoc(previewDoc)">
            <q-btn
              flat
              round
              dense
              size="sm"
              icon="zoom_out"
              class="pane-icon-btn"
              :disable="imageZoom <= 0.6"
              @click="adjustZoom(-0.25)"
            >
              <q-tooltip>Zoom out</q-tooltip>
            </q-btn>
            <span class="zoom-readout">{{ Math.round(imageZoom * 100) }}%</span>
            <q-btn
              flat
              round
              dense
              size="sm"
              icon="zoom_in"
              class="pane-icon-btn"
              :disable="imageZoom >= 3"
              @click="adjustZoom(0.25)"
            >
              <q-tooltip>Zoom in</q-tooltip>
            </q-btn>
            <q-btn
              flat
              round
              dense
              size="sm"
              icon="rotate_right"
              class="pane-icon-btn"
              @click="rotateImage"
            >
              <q-tooltip>Rotate 90°</q-tooltip>
            </q-btn>
            <q-btn
              v-if="imageZoom !== 1 || imageRotation !== 0"
              flat
              round
              dense
              size="sm"
              icon="restart_alt"
              class="pane-icon-btn"
              @click="resetImageTransform"
            >
              <q-tooltip>Reset view</q-tooltip>
            </q-btn>
          </template>

          <q-btn
            flat
            round
            dense
            size="sm"
            icon="download"
            class="pane-icon-btn"
            :href="previewDoc.url"
            :download="previewDoc.original_name || previewDoc.document_name"
            target="_blank"
          >
            <q-tooltip>Download</q-tooltip>
          </q-btn>

          <q-btn
            flat
            round
            dense
            size="sm"
            icon="open_in_full"
            class="pane-icon-btn"
            @click="openFullscreenLightbox"
          >
            <q-tooltip>Expand fullscreen</q-tooltip>
          </q-btn>
        </div>
      </div>

      <!-- Stage -->
      <div class="preview-stage col relative-position">
        <q-btn
          v-if="previewList.length > 1"
          flat
          round
          dense
          icon="chevron_left"
          class="stage-nav-btn prev"
          :disable="previewIndex <= 0"
          @click="stepPreview(-1)"
        />

        <div v-if="isImageDoc(previewDoc)" class="image-stage-scroll">
          <img
            v-if="!failedImageIds.has(previewDoc.id)"
            :src="previewDoc.url"
            :alt="previewDoc.document_name"
            class="stage-image"
            :style="imageTransformStyle"
            @error="markImageFailed(previewDoc.id)"
          />
          <div v-else class="column items-center justify-center text-grey-6 q-pa-lg">
            <q-icon name="broken_image" size="40px" />
            <div class="text-caption q-mt-xs">Unable to load image preview</div>
          </div>
        </div>

        <div v-else class="pdf-stage-wrap column no-wrap">
          <iframe
            :src="previewDoc.url"
            :title="previewDoc.document_name"
            class="pdf-stage-iframe col"
          />
        </div>

        <q-btn
          v-if="previewList.length > 1"
          flat
          round
          dense
          icon="chevron_right"
          class="stage-nav-btn next"
          :disable="previewIndex >= previewList.length - 1"
          @click="stepPreview(1)"
        />
      </div>

      <!-- Metadata caption -->
      <div class="preview-meta-bar row items-center justify-between no-wrap">
        <div class="ellipsis text-weight-semibold text-grey-9" :title="previewDoc.document_name">
          {{ previewDoc.document_name }}
        </div>
        <div class="preview-meta-sub no-wrap">
          {{ formatSize(previewDoc.size) }}
          <template v-if="previewDoc.uploaded_at"> · {{ previewDoc.uploaded_at }}</template>
        </div>
      </div>

      <!-- Sibling Thumbnail Strip -->
      <div v-if="previewList.length > 1" class="thumb-strip row no-wrap items-center">
        <button
          v-for="(item, idx) in previewList"
          :key="item.id"
          type="button"
          class="thumb-strip-item"
          :class="{ active: idx === previewIndex }"
          :title="item.document_name"
          @click="selectPreviewIndex(idx)"
        >
          <img
            v-if="isImageDoc(item) && !failedImageIds.has(item.id)"
            :src="item.url"
            :alt="item.document_name"
            loading="lazy"
            @error="markImageFailed(item.id)"
          />
          <div v-else class="thumb-strip-fallback column items-center justify-center">
            <q-icon
              :name="isImageDoc(item) ? 'image' : 'picture_as_pdf'"
              size="18px"
              :color="isImageDoc(item) ? 'grey-6' : 'negative'"
            />
            <span>{{ isImageDoc(item) ? 'IMG' : 'PDF' }}</span>
          </div>
        </button>
      </div>
    </template>

    <!-- BROWSE MODE (CATEGORIES / FOLDERS / FILES) -->
    <template v-else>
      <!-- Search Filter Bar -->
      <div class="pane-search-bar">
        <q-input
          v-model="searchQuery"
          dense
          outlined
          clearable
          :placeholder="searchPlaceholder"
          class="pane-search-input"
        >
          <template #prepend>
            <q-icon name="search" size="16px" color="grey-6" />
          </template>
        </q-input>
      </div>

      <!-- Scrollable Content Body -->
      <div class="pane-body col scroll relative-position">
        <q-inner-loading :showing="loading">
          <q-spinner color="primary" size="26px" />
        </q-inner-loading>

        <!-- Missing Control No Guard -->
        <div v-if="!effectiveControlNo && !loading" class="pane-empty text-center">
          <div class="pane-empty-icon">
            <q-icon name="badge" size="24px" />
          </div>
          <div class="pane-empty-title">Employee ID unavailable</div>
          <div class="pane-empty-copy">
            Employee Control No. is needed to load supporting documents.
          </div>
        </div>

        <!-- VIEW 1: INSIDE AN OPEN FOLDER -->
        <template v-else-if="activeFolder">
          <div v-if="filteredActiveFolderDocs.length" class="pane-section">
            <div class="pane-section-head q-mb-xs">
              FILES ({{ filteredActiveFolderDocs.length }}) ·
              {{ formatSize(docsTotalSize(filteredActiveFolderDocs)) }}
            </div>

            <div class="pane-files-grid">
              <div
                v-for="(doc, idx) in filteredActiveFolderDocs"
                :key="doc.id"
                class="pane-file-card"
                @click="openInlinePreview(filteredActiveFolderDocs, idx)"
              >
                <div class="pane-file-thumb">
                  <img
                    v-if="isImageDoc(doc) && !failedImageIds.has(doc.id)"
                    :src="doc.url"
                    :alt="doc.document_name"
                    loading="lazy"
                    @error="markImageFailed(doc.id)"
                  />
                  <div v-else class="pane-pdf-thumb column items-center justify-center">
                    <q-icon
                      :name="isImageDoc(doc) ? 'image' : 'picture_as_pdf'"
                      size="28px"
                      :color="isImageDoc(doc) ? 'grey-5' : 'negative'"
                    />
                    <span>{{ isImageDoc(doc) ? 'IMAGE' : 'PDF' }}</span>
                  </div>
                </div>
                <div class="pane-file-meta">
                  <div class="pane-file-title ellipsis" :title="doc.document_name">
                    {{ doc.document_name }}
                  </div>
                  <div class="pane-file-sub ellipsis">
                    {{ formatSize(doc.size) }}
                    <template v-if="doc.uploaded_at"> · {{ doc.uploaded_at }}</template>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else-if="!loading" class="pane-empty text-center">
            <div class="pane-empty-icon">
              <q-icon name="folder_open" size="24px" />
            </div>
            <div class="pane-empty-title">
              {{ normalizedQuery ? 'No matching files in folder' : 'This folder is empty' }}
            </div>
            <div class="pane-empty-copy">
              {{
                normalizedQuery
                  ? 'Try clearing the search box above.'
                  : 'No documents have been added to this folder yet.'
              }}
            </div>
          </div>
        </template>

        <!-- VIEW 2: INSIDE A CATEGORY (e.g. Service Record by default) -->
        <template v-else-if="activeCategory">
          <template v-if="filteredCategoryFolders.length || filteredCategoryRootDocs.length">
            <!-- Folders inside Category -->
            <div v-if="filteredCategoryFolders.length" class="pane-section q-mb-md">
              <div class="pane-section-head q-mb-xs">
                FOLDERS ({{ filteredCategoryFolders.length }})
              </div>

              <div class="column q-gutter-y-xs">
                <div
                  v-for="folder in filteredCategoryFolders"
                  :key="folder.id"
                  class="pane-folder-row row items-center no-wrap"
                  @click="openFolder(folder.id, activeCategory.id)"
                >
                  <div class="pane-folder-badge">
                    <q-icon name="folder" size="18px" />
                  </div>
                  <div class="col overflow-hidden q-ml-sm">
                    <div class="pane-folder-name ellipsis" :title="folder.name">
                      {{ folder.name }}
                    </div>
                    <div class="pane-folder-sub">
                      {{ categoryFolderDocs(folder.id, activeCategory.id).length }}
                      {{
                        categoryFolderDocs(folder.id, activeCategory.id).length === 1
                          ? 'file'
                          : 'files'
                      }}
                      ·
                      {{
                        formatSize(docsTotalSize(categoryFolderDocs(folder.id, activeCategory.id)))
                      }}
                    </div>
                  </div>
                  <q-icon name="chevron_right" size="18px" class="text-grey-5" />
                </div>
              </div>
            </div>

            <!-- Individual Root Files inside Category -->
            <div v-if="filteredCategoryRootDocs.length" class="pane-section">
              <div class="pane-section-head q-mb-xs">
                {{ filteredCategoryFolders.length ? 'INDIVIDUAL FILES' : 'FILES' }} ({{
                  filteredCategoryRootDocs.length
                }})
              </div>

              <div class="pane-files-grid">
                <div
                  v-for="(doc, idx) in filteredCategoryRootDocs"
                  :key="doc.id"
                  class="pane-file-card"
                  @click="openInlinePreview(filteredCategoryRootDocs, idx)"
                >
                  <div class="pane-file-thumb">
                    <img
                      v-if="isImageDoc(doc) && !failedImageIds.has(doc.id)"
                      :src="doc.url"
                      :alt="doc.document_name"
                      loading="lazy"
                      @error="markImageFailed(doc.id)"
                    />
                    <div v-else class="pane-pdf-thumb column items-center justify-center">
                      <q-icon
                        :name="isImageDoc(doc) ? 'image' : 'picture_as_pdf'"
                        size="28px"
                        :color="isImageDoc(doc) ? 'grey-5' : 'negative'"
                      />
                      <span>{{ isImageDoc(doc) ? 'IMAGE' : 'PDF' }}</span>
                    </div>
                  </div>
                  <div class="pane-file-meta">
                    <div class="pane-file-title ellipsis" :title="doc.document_name">
                      {{ doc.document_name }}
                    </div>
                    <div class="pane-file-sub ellipsis">
                      {{ formatSize(doc.size) }}
                      <template v-if="doc.uploaded_at"> · {{ doc.uploaded_at }}</template>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>

          <!-- Empty Category State -->
          <div v-else-if="!loading" class="pane-empty text-center">
            <div class="pane-empty-icon">
              <q-icon :name="categoryIcon(activeCategory.key_name)" size="24px" />
            </div>
            <div class="pane-empty-title">
              {{
                normalizedQuery
                  ? `No matches in ${activeCategory.name}`
                  : `No documents in ${activeCategory.name}`
              }}
            </div>
            <div class="pane-empty-copy">
              {{
                normalizedQuery
                  ? 'Try another keyword or browse all folders.'
                  : 'Check All Docs if the supporting file was uploaded in another folder.'
              }}
            </div>
            <div class="row items-center justify-center q-mt-md">
              <q-btn
                outline
                dense
                no-caps
                icon="grid_view"
                label="Browse All Docs"
                class="pane-secondary-btn"
                @click="goRoot"
              />
            </div>
          </div>
        </template>

        <!-- VIEW 3: ROOT (ALL CATEGORIES + GLOBAL SEARCH) -->
        <template v-else>
          <template
            v-if="
              filteredCategories.length ||
              (normalizedQuery && (filteredAllFolders.length || filteredAllDocs.length))
            "
          >
            <div v-if="filteredCategories.length" class="pane-section q-mb-md">
              <div class="pane-section-head q-mb-xs">
                CATEGORIES ({{ filteredCategories.length }})
              </div>

              <div class="column q-gutter-y-xs">
                <div
                  v-for="cat in filteredCategories"
                  :key="cat.id"
                  class="pane-category-row row items-center no-wrap"
                  @click="openCategory(cat.id)"
                >
                  <div class="pane-cat-badge" :class="`cat-tone-${categoryTone(cat.key_name)}`">
                    <q-icon :name="categoryIcon(cat.key_name)" size="18px" />
                  </div>
                  <div class="col overflow-hidden q-ml-sm">
                    <div class="row items-center no-wrap q-gutter-x-xs">
                      <span class="pane-folder-name ellipsis" :title="cat.name">
                        {{ cat.name }}
                      </span>
                      <span
                        v-if="defaultCategory && sameId(cat.id, defaultCategory.id)"
                        class="default-tag"
                      >
                        Default
                      </span>
                    </div>
                    <div class="pane-folder-sub">
                      {{ categoryCount(cat.id) }}
                      {{ categoryCount(cat.id) === 1 ? 'file' : 'files' }}
                      · {{ formatSize(categoryTotalSize(cat.id)) }}
                    </div>
                  </div>
                  <q-icon name="chevron_right" size="18px" class="text-grey-5" />
                </div>
              </div>
            </div>

            <!-- Global Search Matching Folders -->
            <div v-if="normalizedQuery && filteredAllFolders.length" class="pane-section q-mb-md">
              <div class="pane-section-head q-mb-xs">
                MATCHING FOLDERS ({{ filteredAllFolders.length }})
              </div>
              <div class="column q-gutter-y-xs">
                <div
                  v-for="folder in filteredAllFolders"
                  :key="folder.id"
                  class="pane-folder-row row items-center no-wrap"
                  @click="openFolder(folder.id, folder.category_id)"
                >
                  <div class="pane-folder-badge">
                    <q-icon name="folder" size="18px" />
                  </div>
                  <div class="col overflow-hidden q-ml-sm">
                    <div class="pane-folder-name ellipsis">{{ folder.name }}</div>
                    <div class="pane-folder-sub">
                      {{ categoryLabel(folder.category_id) }} ·
                      {{ folderDocs(folder.id).length }}
                      {{ folderDocs(folder.id).length === 1 ? 'file' : 'files' }}
                    </div>
                  </div>
                  <q-icon name="chevron_right" size="18px" class="text-grey-5" />
                </div>
              </div>
            </div>

            <!-- Global Search Matching Files -->
            <div v-if="normalizedQuery && filteredAllDocs.length" class="pane-section">
              <div class="pane-section-head q-mb-xs">
                MATCHING FILES ({{ filteredAllDocs.length }})
              </div>
              <div class="pane-files-grid">
                <div
                  v-for="(doc, idx) in filteredAllDocs"
                  :key="doc.id"
                  class="pane-file-card"
                  @click="openInlinePreview(filteredAllDocs, idx)"
                >
                  <div class="pane-file-thumb">
                    <img
                      v-if="isImageDoc(doc) && !failedImageIds.has(doc.id)"
                      :src="doc.url"
                      :alt="doc.document_name"
                      loading="lazy"
                      @error="markImageFailed(doc.id)"
                    />
                    <div v-else class="pane-pdf-thumb column items-center justify-center">
                      <q-icon
                        :name="isImageDoc(doc) ? 'image' : 'picture_as_pdf'"
                        size="28px"
                        :color="isImageDoc(doc) ? 'grey-5' : 'negative'"
                      />
                      <span>{{ isImageDoc(doc) ? 'IMAGE' : 'PDF' }}</span>
                    </div>
                  </div>
                  <div class="pane-file-meta">
                    <div class="pane-file-title ellipsis" :title="doc.document_name">
                      {{ doc.document_name }}
                    </div>
                    <div class="pane-file-sub ellipsis">
                      {{ categoryLabel(doc.document_category_id) }} · {{ formatSize(doc.size) }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>

          <div v-else-if="!loading" class="pane-empty text-center">
            <div class="pane-empty-icon">
              <q-icon :name="normalizedQuery ? 'search_off' : 'photo_library'" size="24px" />
            </div>
            <div class="pane-empty-title">
              {{ normalizedQuery ? 'No matching documents' : 'No categories available' }}
            </div>
            <div class="pane-empty-copy">
              {{
                normalizedQuery
                  ? 'Try a different folder or file keyword.'
                  : 'No employee document categories were returned.'
              }}
            </div>
          </div>
        </template>
      </div>
    </template>

    <!-- Fullscreen Lightbox Dialog -->
    <q-dialog
      v-model="lightboxOpen"
      transition-show="fade"
      transition-hide="fade"
      backdrop-filter="blur(6px)"
      @keydown.left="stepPreview(-1)"
      @keydown.right="stepPreview(1)"
    >
      <q-card v-if="previewDoc" class="pane-lightbox-card column no-wrap no-shadow">
        <div class="pane-lightbox-header row items-center no-wrap">
          <div class="col overflow-hidden">
            <div class="text-subtitle2 text-weight-bold text-grey-9 ellipsis">
              {{ previewDoc.document_name }}
            </div>
            <div class="text-caption text-grey-7">
              {{ previewIndex + 1 }} of {{ previewList.length }} ·
              {{ categoryLabel(previewDoc.document_category_id) }} ·
              {{ formatSize(previewDoc.size) }}
            </div>
          </div>
          <div class="row items-center q-gutter-x-xs no-wrap">
            <q-btn
              flat
              round
              dense
              icon="download"
              :href="previewDoc.url"
              :download="previewDoc.original_name || previewDoc.document_name"
              target="_blank"
            >
              <q-tooltip>Download</q-tooltip>
            </q-btn>
            <q-btn v-close-popup flat round dense icon="close" />
          </div>
        </div>

        <div class="pane-lightbox-stage col row items-center justify-center relative-position">
          <q-btn
            v-if="previewList.length > 1"
            flat
            round
            icon="chevron_left"
            class="stage-nav-btn prev"
            :disable="previewIndex <= 0"
            @click="stepPreview(-1)"
          />

          <img
            v-if="isImageDoc(previewDoc)"
            :src="previewDoc.url"
            :alt="previewDoc.document_name"
            class="pane-lightbox-img"
          />
          <iframe
            v-else
            :src="previewDoc.url"
            :title="previewDoc.document_name"
            class="pane-lightbox-pdf"
          />

          <q-btn
            v-if="previewList.length > 1"
            flat
            round
            icon="chevron_right"
            class="stage-nav-btn next"
            :disable="previewIndex >= previewList.length - 1"
            @click="stepPreview(1)"
          />
        </div>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import employeeDocumentService, { resolveDocumentUrl } from '@/services/employeeDocumentService'

const props = defineProps({
  controlNo: {
    type: [String, Number],
    default: '',
  },
  defaultCategoryKey: {
    type: String,
    default: 'service_record',
  },
})

const emit = defineEmits(['close', 'counts-updated'])
const $q = useQuasar()

const effectiveControlNo = computed(() => String(props.controlNo ?? '').trim())

const loading = ref(false)
const categories = ref([])
const folders = ref([])
const documents = ref([])
const failedImageIds = ref(new Set())

const activeCategoryId = ref(null)
const activeFolderId = ref(null)
const searchQuery = ref('')

// Inline preview & lightbox state
const previewList = ref([])
const previewIndex = ref(-1)
const imageZoom = ref(1)
const imageRotation = ref(0)
const lightboxOpen = ref(false)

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

const defaultCategory = computed(() => {
  return (
    categories.value.find((cat) => matchesCategoryKey(cat, props.defaultCategoryKey)) ||
    categories.value[0] ||
    null
  )
})

const activeCategory = computed(
  () => categories.value.find((cat) => sameId(cat.id, activeCategoryId.value)) || null,
)

const activeFolder = computed(
  () => folders.value.find((folder) => sameId(folder.id, activeFolderId.value)) || null,
)

const isOnDefaultCategory = computed(
  () => Boolean(defaultCategory.value) && sameId(activeCategoryId.value, defaultCategory.value.id),
)

const previewDoc = computed(() => {
  if (previewIndex.value < 0 || previewIndex.value >= previewList.value.length) return null
  return previewList.value[previewIndex.value] || null
})

const imageTransformStyle = computed(() => ({
  transform: `scale(${imageZoom.value}) rotate(${imageRotation.value}deg)`,
}))

const normalizedQuery = computed(() => (searchQuery.value || '').trim().toLowerCase())

const searchPlaceholder = computed(() => {
  if (activeFolder.value) return `Search in ${activeFolder.value.name}...`
  if (activeCategory.value) return `Search in ${activeCategory.value.name}...`
  return 'Search all folders & files...'
})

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

const filteredActiveFolderDocs = computed(() => {
  if (!normalizedQuery.value) return activeFolderDocuments.value
  return activeFolderDocuments.value.filter(
    (doc) =>
      doc.document_name.toLowerCase().includes(normalizedQuery.value) ||
      (doc.original_name || '').toLowerCase().includes(normalizedQuery.value),
  )
})

const filteredCategoryFolders = computed(() => {
  if (!normalizedQuery.value) return activeCategoryFolders.value
  return activeCategoryFolders.value.filter((folder) => {
    if (folder.name.toLowerCase().includes(normalizedQuery.value)) return true
    return categoryFolderDocs(folder.id, activeCategoryId.value).some((doc) =>
      doc.document_name.toLowerCase().includes(normalizedQuery.value),
    )
  })
})

const filteredCategoryRootDocs = computed(() => {
  if (!normalizedQuery.value) return activeCategoryRootDocuments.value
  return activeCategoryRootDocuments.value.filter(
    (doc) =>
      doc.document_name.toLowerCase().includes(normalizedQuery.value) ||
      (doc.original_name || '').toLowerCase().includes(normalizedQuery.value),
  )
})

const filteredCategories = computed(() => {
  if (!normalizedQuery.value) return categories.value
  return categories.value.filter((cat) => {
    if (cat.name.toLowerCase().includes(normalizedQuery.value)) return true
    return categoryDocs(cat.id).some((doc) =>
      doc.document_name.toLowerCase().includes(normalizedQuery.value),
    )
  })
})

const filteredAllFolders = computed(() => {
  if (!normalizedQuery.value) return folders.value
  return folders.value.filter(
    (folder) =>
      folder.name.toLowerCase().includes(normalizedQuery.value) ||
      folderDocs(folder.id).some((doc) =>
        doc.document_name.toLowerCase().includes(normalizedQuery.value),
      ),
  )
})

const filteredAllDocs = computed(() => {
  if (!normalizedQuery.value) return documents.value
  return documents.value.filter(
    (doc) =>
      doc.document_name.toLowerCase().includes(normalizedQuery.value) ||
      (doc.original_name || '').toLowerCase().includes(normalizedQuery.value),
  )
})

const currentScopeCount = computed(() => {
  if (activeFolder.value) return activeFolderDocuments.value.length
  if (activeCategory.value) return categoryCount(activeCategory.value.id)
  return documents.value.length
})

function emitCounts() {
  const defaultCatId = defaultCategory.value?.id
  const defaultCount = defaultCatId ? categoryCount(defaultCatId) : 0
  emit('counts-updated', {
    defaultCategoryCount: defaultCount,
    totalCount: documents.value.length,
  })
}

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
    // Ignore storage quota errors
  }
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

async function loadGallery({ preserveSelection = false } = {}) {
  if (!preserveSelection) {
    closePreview()
    activeFolderId.value = null
    activeCategoryId.value = null
    searchQuery.value = ''
    folders.value = []
    documents.value = []
    categories.value = []
    failedImageIds.value = new Set()
  }

  if (!effectiveControlNo.value) {
    emitCounts()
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

      const mergedDocs = categoryResults.flat().sort((a, b) => Number(b.id) - Number(a.id))
      documents.value = mergedDocs
      rebuildFoldersFromDocuments(mergedDocs)
    }

    if (!preserveSelection && defaultCategory.value) {
      activeCategoryId.value = defaultCategory.value.id
    } else if (preserveSelection && previewDoc.value) {
      const currentId = previewDoc.value.id
      const refreshedList = activeFolder.value
        ? activeFolderDocuments.value
        : activeCategory.value
          ? activeCategoryRootDocuments.value
          : documents.value
      const nextIdx = refreshedList.findIndex((d) => sameId(d.id, currentId))
      if (nextIdx !== -1) {
        previewList.value = refreshedList
        previewIndex.value = nextIdx
      } else {
        closePreview()
      }
    }

    emitCounts()
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getApiErrorMessage(error, 'Failed to load supporting documents.'),
      position: 'top',
    })
  } finally {
    loading.value = false
  }
}

function resetToDefaultCategory() {
  closePreview()
  activeFolderId.value = null
  searchQuery.value = ''
  activeCategoryId.value = defaultCategory.value ? defaultCategory.value.id : null
}

function goRoot() {
  closePreview()
  activeFolderId.value = null
  activeCategoryId.value = null
  searchQuery.value = ''
}

function onCategoryCrumbClick() {
  if (previewDoc.value) {
    closePreview()
  }
  if (activeFolder.value) {
    activeFolderId.value = null
    searchQuery.value = ''
  }
}

async function openCategory(categoryId) {
  const normalizedCatId = normalizeId(categoryId)
  closePreview()
  activeCategoryId.value = normalizedCatId
  activeFolderId.value = null
  searchQuery.value = ''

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
    emitCounts()
  } catch {
    // Keep already-loaded documents if background refresh fails
  }
}

function folderCategoryId(folderId) {
  const normalizedFolderId = normalizeId(folderId)
  if (normalizedFolderId === null) return null
  const folder = folders.value.find((f) => sameId(f.id, normalizedFolderId))
  if (folder?.category_id) return normalizeId(folder.category_id)
  const firstDoc = documents.value.find((doc) => sameId(doc.folder_id, normalizedFolderId))
  return normalizeId(firstDoc?.document_category_id)
}

async function openFolder(folderId, categoryId = null) {
  const normalizedFolderId = normalizeId(folderId)
  closePreview()
  activeFolderId.value = normalizedFolderId
  activeCategoryId.value =
    normalizeId(categoryId) ?? activeCategoryId.value ?? folderCategoryId(normalizedFolderId)
  searchQuery.value = ''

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
      emitCounts()
    }
  } catch {
    // Keep already-loaded documents
  }
}

// Inline Preview Controls
function openInlinePreview(list, index = 0) {
  if (!Array.isArray(list) || !list.length) return
  previewList.value = [...list]
  previewIndex.value = Math.max(0, Math.min(index, list.length - 1))
  resetImageTransform()
}

function closePreview() {
  previewIndex.value = -1
  previewList.value = []
  lightboxOpen.value = false
  resetImageTransform()
}

function selectPreviewIndex(idx) {
  if (idx >= 0 && idx < previewList.value.length) {
    previewIndex.value = idx
    resetImageTransform()
  }
}

function stepPreview(delta) {
  const next = previewIndex.value + delta
  if (next >= 0 && next < previewList.value.length) {
    previewIndex.value = next
    resetImageTransform()
  }
}

function adjustZoom(delta) {
  const next = Math.round((imageZoom.value + delta) * 100) / 100
  imageZoom.value = Math.min(3, Math.max(0.6, next))
}

function rotateImage() {
  imageRotation.value = (imageRotation.value + 90) % 360
}

function resetImageTransform() {
  imageZoom.value = 1
  imageRotation.value = 0
}

function openFullscreenLightbox() {
  if (previewDoc.value) {
    lightboxOpen.value = true
  }
}

// Helpers
function categoryDocs(categoryId) {
  return documents.value.filter((doc) => sameId(doc.document_category_id, categoryId))
}

function categoryCount(categoryId) {
  const loaded = categoryDocs(categoryId).length
  if (loaded) return loaded
  const cat = categories.value.find((c) => sameId(c.id, categoryId))
  return Array.isArray(cat?.employee_documents) ? cat.employee_documents.length : 0
}

function categoryTotalSize(categoryId) {
  return docsTotalSize(categoryDocs(categoryId))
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

function docsTotalSize(list = []) {
  return list.reduce((sum, doc) => sum + (Number(doc.size) || 0), 0)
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

function isImageDoc(doc) {
  if (!doc) return false
  if (doc.mime_type?.startsWith('image/')) return true
  if (typeof doc.url === 'string' && doc.url.startsWith('data:image/')) return true
  return /\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(doc.original_name || doc.document_name || '')
}

function markImageFailed(docId) {
  if (!docId) return
  const next = new Set(failedImageIds.value)
  next.add(docId)
  failedImageIds.value = next
}

function formatSize(bytes = 0) {
  if (!bytes) return '0 KB'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** index).toFixed(index > 1 ? 1 : 0)} ${units[index]}`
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

watch(
  effectiveControlNo,
  (nextNo, prevNo) => {
    if (nextNo && nextNo !== prevNo) {
      loadGallery({ preserveSelection: false })
    } else if (!nextNo) {
      categories.value = []
      folders.value = []
      documents.value = []
      emitCounts()
    }
  },
  { immediate: true },
)

onMounted(() => {
  if (effectiveControlNo.value && !categories.value.length && !loading.value) {
    loadGallery({ preserveSelection: false })
  }
})

defineExpose({
  resetToDefaultCategory,
  reload: () => loadGallery({ preserveSelection: true }),
})
</script>

<style scoped>
.supporting-docs-pane {
  height: 100%;
  min-height: 0;
  background: #f8fafc;
  color: #1e293b;
}

/* Header */
.pane-header {
  padding: 9px 12px;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.pane-header-icon {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  background: #eaf5ee;
  color: #006430;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.pane-header-title {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.35px;
  text-transform: uppercase;
  color: #0f172a;
}

.pane-count-pill {
  padding: 1px 7px;
  border-radius: 999px;
  background: #eef2f6;
  color: #475569;
  font-size: 10.5px;
  font-weight: 700;
}

.jump-default-btn {
  background: #eef6f0;
  color: #15803d;
  border-radius: 6px;
  padding: 2px 7px;
  font-size: 11px;
  font-weight: 700;
}

.pane-icon-btn {
  color: #475569;
}

/* Breadcrumb Bar */
.pane-breadcrumb {
  padding: 6px 12px;
  background: #f1f5f9;
  border-bottom: 1px solid #e2e8f0;
  min-height: 36px;
  overflow-x: auto;
  flex-shrink: 0;
}

.crumb-btn {
  appearance: none;
  border: 0;
  background: transparent;
  display: inline-flex;
  align-items: center;
  padding: 3px 6px;
  border-radius: 5px;
  color: #475569;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 0.15s ease,
    color 0.15s ease;
}

.crumb-btn:hover {
  background: #e2e8f0;
  color: #0f172a;
}

.crumb-btn.is-current {
  background: #ffffff;
  color: #00572a;
  font-weight: 700;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
}

.crumb-category-group {
  background: transparent;
  border-radius: 5px;
}

.crumb-btn--cat {
  border-top-right-radius: 2px;
  border-bottom-right-radius: 2px;
}

.crumb-dropdown-trigger {
  appearance: none;
  border: 0;
  background: transparent;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 2px;
  border-radius: 4px;
  cursor: pointer;
}

.crumb-dropdown-trigger:hover {
  background: #e2e8f0;
  color: #0f172a;
}

.crumb-ellipsis {
  max-width: 125px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.crumb-sep {
  color: #94a3b8;
  flex-shrink: 0;
  margin: 0 1px;
}

.crumb-file {
  max-width: 120px;
  font-size: 11.5px;
  font-weight: 700;
  color: #0f172a;
  padding: 2px 5px;
}

.folder-accent-icon {
  color: #d97706;
}

/* Search Bar */
.pane-search-bar {
  padding: 8px 12px;
  background: #ffffff;
  border-bottom: 1px solid #eef2f6;
  flex-shrink: 0;
}

.pane-search-input :deep(.q-field__control) {
  height: 34px;
  min-height: 34px;
  border-radius: 7px;
  background: #f8fafc;
}

.pane-search-input :deep(.q-field__marginal) {
  height: 34px;
}

.pane-search-input :deep(.q-field__native) {
  font-size: 12.5px;
  text-transform: none;
}

/* Scrollable Body */
.pane-body {
  padding: 12px;
}

.pane-section-head {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.45px;
  color: #64748b;
  text-transform: uppercase;
}

/* Category & Folder Rows */
.pane-category-row,
.pane-folder-row {
  padding: 9px 10px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.12s ease;
}

.pane-category-row:hover,
.pane-folder-row:hover {
  border-color: #1b8a3e;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
}

.pane-cat-badge,
.pane-folder-badge {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.pane-folder-badge {
  background: #fef3c7;
  color: #d97706;
}

.cat-tone-indigo {
  background: #e0e7ff;
  color: #3730a3;
}

.cat-tone-green {
  background: #dcfce7;
  color: #166534;
}

.cat-tone-blue {
  background: #dbeafe;
  color: #1d4ed8;
}

.cat-tone-amber {
  background: #fef3c7;
  color: #b45309;
}

.pane-folder-name {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.25;
}

.pane-folder-sub {
  font-size: 11px;
  color: #64748b;
  margin-top: 2px;
}

.default-tag {
  padding: 1px 6px;
  border-radius: 999px;
  background: #dcfce7;
  color: #15803d;
  font-size: 10px;
  font-weight: 700;
}

/* File Grid */
.pane-files-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.pane-file-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.pane-file-card:hover {
  border-color: #1b8a3e;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
}

.pane-file-thumb {
  height: 116px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.pane-file-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pane-pdf-thumb {
  width: 100%;
  height: 100%;
  background: #fff5f5;
  gap: 3px;
}

.pane-pdf-thumb span {
  font-size: 10px;
  font-weight: 800;
  color: #b91c1c;
  letter-spacing: 0.5px;
}

.pane-file-meta {
  padding: 7px 9px;
  border-top: 1px solid #f1f5f9;
}

.pane-file-title {
  font-size: 12px;
  font-weight: 700;
  color: #1e293b;
}

.pane-file-sub {
  font-size: 10.5px;
  color: #64748b;
  margin-top: 1px;
}

/* Inline Preview Mode */
.preview-toolbar {
  padding: 6px 10px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.preview-back-btn {
  color: #0f172a;
  font-weight: 700;
}

.preview-index-chip {
  padding: 2px 7px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #475569;
  font-size: 11px;
  font-weight: 700;
}

.zoom-readout {
  font-size: 11px;
  font-weight: 700;
  color: #475569;
  min-width: 36px;
  text-align: center;
}

.preview-stage {
  background: #1e293b;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.image-stage-scroll {
  flex: 1;
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
}

.stage-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 4px;
  transition: transform 0.16s ease;
  transform-origin: center center;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
}

.pdf-stage-wrap {
  flex: 1;
  min-height: 0;
  background: #334155;
}

.pdf-stage-iframe {
  width: 100%;
  height: 100%;
  border: 0;
  background: #ffffff;
}

.stage-nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 5;
  background: rgba(15, 23, 42, 0.65);
  color: #ffffff;
}

.stage-nav-btn:hover {
  background: rgba(15, 23, 42, 0.88);
}

.stage-nav-btn.prev {
  left: 8px;
}

.stage-nav-btn.next {
  right: 8px;
}

.preview-meta-bar {
  padding: 6px 12px;
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  font-size: 12px;
  gap: 8px;
  flex-shrink: 0;
}

.preview-meta-sub {
  font-size: 11px;
  color: #64748b;
  flex-shrink: 0;
}

.thumb-strip {
  padding: 7px 10px;
  gap: 7px;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  overflow-x: auto;
  flex-shrink: 0;
}

.thumb-strip-item {
  appearance: none;
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  padding: 0;
  border-radius: 6px;
  border: 2px solid transparent;
  background: #ffffff;
  overflow: hidden;
  cursor: pointer;
  opacity: 0.72;
  transition:
    opacity 0.15s ease,
    border-color 0.15s ease;
}

.thumb-strip-item:hover {
  opacity: 0.95;
}

.thumb-strip-item.active {
  opacity: 1;
  border-color: #1b8a3e;
  box-shadow: 0 0 0 1px rgba(27, 138, 62, 0.25);
}

.thumb-strip-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-strip-fallback {
  width: 100%;
  height: 100%;
  background: #f1f5f9;
  font-size: 9px;
  font-weight: 800;
  color: #475569;
}

/* Empty State */
.pane-empty {
  padding: 34px 16px;
}

.pane-empty-icon {
  width: 46px;
  height: 46px;
  margin: 0 auto 10px;
  border-radius: 12px;
  background: #eaf5ee;
  color: #1b8a3e;
  display: grid;
  place-items: center;
}

.pane-empty-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #1e293b;
}

.pane-empty-copy {
  font-size: 12px;
  color: #64748b;
  margin-top: 4px;
  line-height: 1.45;
}

/* Buttons & Menus */
.pane-secondary-btn {
  color: #334155;
  border-color: #cbd5e1;
  font-weight: 600;
  border-radius: 7px;
  padding: 4px 12px;
}

.pane-clean-menu {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
}

.pane-menu-header {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  color: #64748b;
  padding-bottom: 4px;
}

.pane-menu-active {
  background: #eaf5ee;
  color: #00572a;
  font-weight: 700;
}

.pane-menu-count {
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  background: #f1f5f9;
  padding: 1px 6px;
  border-radius: 999px;
}

/* Fullscreen Lightbox */
.pane-lightbox-card {
  width: min(1040px, 95vw);
  max-width: 1040px;
  height: min(820px, 92vh);
  border-radius: 12px;
  overflow: hidden;
  background: #ffffff;
}

.pane-lightbox-header {
  padding: 10px 16px;
  border-bottom: 1px solid #e2e8f0;
  background: #ffffff;
}

.pane-lightbox-stage {
  background: #0f172a;
  min-height: 0;
  overflow: hidden;
}

.pane-lightbox-img {
  max-width: 96%;
  max-height: 96%;
  object-fit: contain;
}

.pane-lightbox-pdf {
  width: 100%;
  height: 100%;
  border: 0;
  background: #ffffff;
}
</style>
