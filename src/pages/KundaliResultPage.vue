<template>
  <q-page class="q-pa-md bg-grey-2">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-bold text-primary">
          {{ astroStore.userBirthDetails.name || 'Kundali' }}
        </div>
        <div class="text-caption text-grey-7">
          {{ astroStore.userBirthDetails.cityName }} | {{ astroStore.userBirthDetails.birthDate }}
          {{ astroStore.userBirthDetails.birthTime }}
        </div>
      </div>
      <q-btn icon="edit" label="EDIT" color="primary" outline dense class="q-px-sm" to="/" />
    </div>

    <!-- Active Rate Limit or Error Banner -->
    <q-banner v-if="astroStore.error" class="bg-negative text-white rounded-borders q-mb-md">
      <template v-slot:avatar>
        <q-icon name="warning" color="white" />
      </template>

      <div class="row items-center justify-between">
        <div>
          <span v-if="countdownSeconds > 0">
            Rate limit reached. Please wait <strong>{{ countdownSeconds }}s</strong> before
            retrying.
          </span>
          <span v-else>
            {{ astroStore.error }}
          </span>
        </div>

        <q-btn
          flat
          dense
          color="white"
          label="Retry Now"
          :disable="countdownSeconds > 0 || astroStore.loading"
          @click="handleRetry"
          class="q-ml-sm"
        />
      </div>
    </q-banner>

    <!-- Loading State -->
    <div v-if="astroStore.loading" class="text-center q-pa-xl">
      <q-spinner-dots color="primary" size="50px" />
      <div class="text-caption text-grey-7 q-mt-sm">Loading Kundali data...</div>
    </div>

    <!-- Main Tabs -->
    <div v-else-if="!astroStore.error || astroStore.svgChart" class="q-gutter-y-md">
      <q-card flat bordered class="rounded-borders bg-white">
        <q-tabs
          v-model="activeTab"
          active-color="primary"
          indicator-color="primary"
          align="justify"
          narrow-indicator
        >
          <q-tab name="visual" label="SVG CHART" />
          <q-tab name="planets" label="PLANETS" />
          <q-tab name="dasha" label="DASHA" />
        </q-tabs>

        <q-separator />

        <q-tab-panels v-model="activeTab" animated>
          <!-- SVG Visual Chart Tab -->
          <q-tab-panel name="visual" class="text-center flex flex-center">
            <div v-if="astroStore.svgChart" class="svg-wrapper" v-html="astroStore.svgChart"></div>
            <div v-else class="text-grey-6 q-pa-md">Visual Chart unavailable</div>
          </q-tab-panel>

          <!-- Planets Table Tab -->
          <q-tab-panel name="planets" class="q-pa-none">
            <q-table
              flat
              dense
              :rows="astroStore.planetsList"
              :columns="columns"
              row-key="key"
              hide-pagination
              :pagination="{ rowsPerPage: 15 }"
            />
          </q-tab-panel>

          <!-- Dasha Tab -->
          <q-tab-panel name="dasha">
            <pre
              v-if="astroStore.dashaData"
              class="bg-grey-2 q-pa-sm rounded-borders text-caption"
              style="overflow-x: auto"
            >
              {{ JSON.stringify(astroStore.dashaData, null, 2) }}
            </pre>
            <div v-else class="text-grey-6 text-center q-pa-md">Dasha data unavailable</div>
          </q-tab-panel>
        </q-tab-panels>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAstroStore } from 'src/stores/astroStore'

const astroStore = useAstroStore()
const activeTab = ref('visual')
const timer = ref(null)
const now = ref(Date.now())

const columns = [
  { name: 'name', label: 'Body', field: 'name', align: 'left' },
  { name: 'sign', label: 'Sign', field: 'sign', align: 'left' },
  { name: 'house', label: 'House', field: 'house', align: 'center' },
  {
    name: 'degree',
    label: 'Degree',
    field: (r) => `${Number(r.degree).toFixed(2)}°`,
    align: 'right',
  },
]

const countdownSeconds = computed(() => {
  const remaining = Math.ceil((astroStore.cooldownUntil - now.value) / 1000)
  return remaining > 0 ? remaining : 0
})

function handleRetry() {
  astroStore.fetchAllKundaliData(true)
}

onMounted(() => {
  timer.value = setInterval(() => {
    now.value = Date.now()
  }, 1000)

  astroStore.fetchAllKundaliData()
})

onUnmounted(() => {
  if (timer.value) clearInterval(timer.value)
})
</script>

<style scoped>
.rounded-borders {
  border-radius: 12px;
}
.svg-wrapper :deep(svg) {
  width: 100%;
  max-width: 550px;
  height: auto;
  display: block;
  margin: 0 auto;
}
</style>
