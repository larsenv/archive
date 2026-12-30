<template>
  <v-app>
    <v-app-bar>
      <v-app-bar-title>
        <h1 class="title">Spiffy360 <span class="font-weight-light">Archive</span></h1>
      </v-app-bar-title>
      <v-btn href="https://rc24.xyz/goodies/themes/" target="_blank" rel="noopener noreferrer" :size="xs ? 'small' : 'default'">{{ xs ? 'More' : 'More Themes' }}</v-btn>
      <v-btn
        href="https://archive.org/download/spiffy360_wii_downloads/"
        target="_blank"
        rel="noopener noreferrer"
        :size="xs ? 'small' : 'default'"
      >{{ xs ? 'Downloads' : 'Downloads Archive' }}</v-btn>
    </v-app-bar>
    <v-main class="spiffybg">
      <div class="content">
        <v-select
          v-model="software"
          :items="softwareItems"
          label="Software"
          variant="solo"
          class="mt-6 mx-4"
        />
        <v-text-field
          v-model="search"
          label="Search"
          variant="solo"
          clearable
          class="mx-4"
        />
        <p v-if="visible.length === 0" class="mx-4">No themes found.</p>
        <v-card v-for="theme in visible" :key="theme.id" class="mb-8 mx-4 pa-4">
          <v-row align="center">
            <v-col cols="12" md="6">
              <v-img
                v-if="previewIds.has(String(theme.id))"
                :aspect-ratio="1.7"
                :src="`/img/${theme.id}.jpg`"
                :alt="`Preview of the ${theme.name} theme for ${theme.software}`"
              />
              <div v-else class="no-preview">No preview available</div>
            </v-col>
            <v-col cols="12" md="6">
              <h2 class="name"><a :href="`/theme/${theme.id}.html`">{{ theme.name }}</a></h2>
              <p>uploaded by {{ theme.createdBy }} on {{ formatDate(theme.updated || theme.added) }}</p>
              <p v-if="theme.supportedVersion" class="mt-4">
                Supported Software: {{ theme.software }} {{ theme.supportedVersion }}
              </p>
              <p v-if="theme.votes" class="mt-4">Rating: {{ theme.rating }} / 10<br>Votes: {{ theme.votes }}</p>
              <p v-else class="mt-4">No votes</p>
              <v-btn v-if="safeUrl(theme.url)" :href="safeUrl(theme.url)" class="mt-4" rel="nofollow noopener noreferrer">Download</v-btn>
            </v-col>
          </v-row>
        </v-card>
        <footer class="mx-4 pb-6">
          Browse by software:
          <a v-for="item in softwareItems" :key="item" :href="`/themes/${slug(item)}.html`" class="mr-3">{{ item }}</a>
        </footer>
      </div>
    </v-main>
  </v-app>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import firstBy from 'thenby'
import themes from '@/assets/meta.json'
import previews from 'virtual:previews'

const previewIds = new Set(previews)

const softwareItems = [
  'USB Loader GX',
  'WiiFlow',
  'MyMenuify',
  'Gecko OS',
  'Configurable USB Loader',
  'Homebrew Channel',
  'Wodeflow',
  'Save Game GX',
  'WiiMC'
]
const { xs } = useDisplay()
const software = ref('USB Loader GX')
const search = ref('')

const sorted = [...themes].reverse().sort(firstBy((t) => (t.votes || 0) * (t.rating || 0), -1).thenBy('name'))

const visible = computed(() => {
  const query = (search.value || '').trim().toLowerCase()
  return sorted.filter((t) => t.software === software.value && t.name.toLowerCase().includes(query))
})

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const formatDate = (value) => new Date(value).toLocaleDateString('en-US', {
  weekday: 'short',
  month: 'short',
  day: '2-digit',
  year: 'numeric',
  timeZone: 'UTC'
}).replace(/,/g, '')
const safeUrl = (value) => {
  try {
    const parsed = new URL(String(value))
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href
  } catch {
    // Reject invalid URLs.
  }
  return ''
}
</script>

<style scoped>
.spiffybg {
  background: url('/background.jpg');
}
.content {
  max-width: 75rem;
  margin: 0 auto;
}
.title {
  font-size: 1.5rem;
  font-weight: 500;
}
.name {
  font-size: 1.5rem;
  font-weight: 400;
}
.name a {
  color: inherit;
}
footer a {
  color: #64b5f6;
}
.no-preview {
  aspect-ratio: 1.7;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #242424;
  color: #9e9e9e;
  border-radius: 4px;
}
</style>
