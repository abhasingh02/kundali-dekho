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
          <q-tab-panel name="dasha" class="q-pa-none">
            <div v-if="astroStore.dashaData" class="q-pa-md q-gutter-y-md">
              <!-- Overview: Moon Nakshatra & Birth Balance -->
              <div class="row q-col-gutter-sm">
                <div class="col-12 col-sm-6" v-if="astroStore.dashaData.moon_nakshatra">
                  <q-card flat bordered class="bg-grey-1">
                    <q-card-section class="q-pa-sm">
                      <div class="text-caption text-grey-7">MOON NAKSHATRA</div>
                      <div class="text-subtitle1 text-bold text-primary">
                        {{ astroStore.dashaData.moon_nakshatra.name }}
                        <q-badge color="primary" outline class="q-ml-xs">
                          Pada {{ astroStore.dashaData.moon_nakshatra.pada }}
                        </q-badge>
                      </div>
                      <div class="text-caption text-grey-9">
                        Lord: <strong>{{ astroStore.dashaData.moon_nakshatra.lord }}</strong>
                      </div>
                    </q-card-section>
                  </q-card>
                </div>

                <div class="col-12 col-sm-6" v-if="astroStore.dashaData.birth_balance">
                  <q-card flat bordered class="bg-grey-1">
                    <q-card-section class="q-pa-sm">
                      <div class="text-caption text-grey-7">BIRTH BALANCE</div>
                      <div class="text-subtitle1 text-bold text-secondary">
                        {{ astroStore.dashaData.birth_balance.lord }}
                      </div>
                      <div class="text-caption text-grey-9">
                        Remaining:
                        {{ astroStore.dashaData.birth_balance.remaining_years?.toFixed(2) }} yrs
                      </div>
                    </q-card-section>
                  </q-card>
                </div>
              </div>

              <!-- Active Periods -->
              <q-card flat bordered v-if="astroStore.dashaData.active_periods?.length">
                <q-card-section class="q-pa-sm bg-grey-2">
                  <div class="text-subtitle2 text-bold text-primary">Active Dasha Periods</div>
                </q-card-section>
                <q-separator />
                <q-list separator dense>
                  <q-item
                    v-for="(period, idx) in astroStore.dashaData.active_periods"
                    :key="idx"
                    class="q-py-sm"
                  >
                    <q-item-section>
                      <div class="row items-center justify-between">
                        <span class="text-weight-bold">
                          {{ period.level }}: <span class="text-primary">{{ period.lord }}</span>
                        </span>
                        <q-badge v-if="period.remaining_days" color="primary" outline>
                          {{ period.remaining_days }} days left
                        </q-badge>
                      </div>
                      <div class="text-caption text-grey-7 q-mt-xs">
                        {{ period.start }} to {{ period.end }}
                        <template v-if="period.duration_years">
                          ({{ period.duration_years }} yrs)
                        </template>
                      </div>
                      <q-linear-progress
                        v-if="period.progress_fraction !== undefined"
                        :value="period.progress_fraction"
                        color="primary"
                        track-color="grey-3"
                        class="q-mt-xs rounded-borders"
                        style="height: 6px"
                      />
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-card>

              <!-- Timeline Hierarchy -->
              <q-card flat bordered v-if="astroStore.dashaData.timeline?.length">
                <q-card-section class="q-pa-sm bg-grey-2">
                  <div class="text-subtitle2 text-bold text-primary">Dasha Timeline</div>
                </q-card-section>
                <q-separator />

                <q-list separator class="rounded-borders">
                  <q-expansion-item
                    v-for="maha in astroStore.dashaData.timeline"
                    :key="maha.lord + maha.start"
                    expand-separator
                    dense
                    dense-toggle
                  >
                    <template v-slot:header>
                      <q-item-section>
                        <q-item-label class="text-weight-bold">
                          Mahadasha: {{ maha.lord }}
                        </q-item-label>
                        <q-item-label caption>
                          {{ maha.start }} — {{ maha.end }} ({{ maha.duration_years }} yrs)
                        </q-item-label>
                      </q-item-section>
                    </template>

                    <q-card class="bg-grey-1">
                      <q-card-section class="q-pa-xs">
                        <q-list dense separator class="q-pl-sm">
                          <q-expansion-item
                            v-for="antar in maha.sub_periods"
                            :key="antar.lord + antar.start"
                            expand-separator
                            dense
                            dense-toggle
                          >
                            <template v-slot:header>
                              <q-item-section>
                                <q-item-label class="text-weight-medium">
                                  Antardasha: {{ antar.lord }}
                                </q-item-label>
                                <q-item-label caption>
                                  {{ antar.start }} — {{ antar.end }}
                                </q-item-label>
                              </q-item-section>
                            </template>

                            <q-card class="bg-grey-2">
                              <q-card-section class="q-pa-xs">
                                <q-list dense separator class="q-pl-md">
                                  <q-item
                                    v-for="prat in antar.sub_periods"
                                    :key="prat.lord + prat.start"
                                    class="q-py-xs"
                                  >
                                    <q-item-section>
                                      <q-item-label caption class="text-weight-bold text-grey-9">
                                        Pratyantardasha: {{ prat.lord }}
                                      </q-item-label>
                                      <q-item-label caption class="text-grey-7">
                                        {{ prat.start }} — {{ prat.end }}
                                      </q-item-label>
                                    </q-item-section>
                                  </q-item>
                                </q-list>
                              </q-card-section>
                            </q-card>
                          </q-expansion-item>
                        </q-list>
                      </q-card-section>
                    </q-card>
                  </q-expansion-item>
                </q-list>
              </q-card>
            </div>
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
