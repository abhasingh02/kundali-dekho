<template>
  <q-page class="q-pa-md bg-grey-1 flex flex-center">
    <div class="full-width" style="max-width: 500px">
      <div class="text-center q-mb-lg">
        <q-avatar
          size="64px"
          color="primary"
          text-color="white"
          icon="auto_awesome"
          class="q-mb-xs shadow-3"
        />
        <div class="text-h5 text-bold text-primary">Enter Birth Details</div>
        <div class="text-caption text-grey-7">
          Accurate time & location ensure precise Kundali calculations
        </div>
      </div>

      <q-card flat bordered class="rounded-borders shadow-1">
        <q-card-section class="q-pa-lg">
          <q-form @submit="onSubmit" class="q-gutter-y-md">
            <!-- Full Name -->
            <q-input
              v-model="form.name"
              label="Full Name"
              outlined
              dense
              placeholder="e.g. Rahul Sharma"
              :rules="[(val) => !!val || 'Name required']"
            >
              <template v-slot:prepend><q-icon name="person" color="primary" /></template>
            </q-input>

            <!-- Gender Toggle -->
            <div>
              <div class="text-caption text-grey-7 q-mb-xs">Gender</div>
              <q-btn-toggle
                v-model="form.gender"
                spread
                no-caps
                rounded
                unelevated
                toggle-color="primary"
                color="grey-3"
                text-color="grey-8"
                :options="[
                  { label: 'Male', value: 'male' },
                  { label: 'Female', value: 'female' },
                  { label: 'Other', value: 'other' },
                ]"
              />
            </div>

            <!-- Date & Time Picker Row -->
            <div class="row q-col-gutter-sm">
              <div class="col-6">
                <q-input
                  v-model="form.birthDate"
                  label="Date"
                  outlined
                  dense
                  readonly
                  class="cursor-pointer"
                >
                  <template v-slot:prepend><q-icon name="event" color="primary" /></template>
                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                    <q-date v-model="form.birthDate" mask="YYYY/MM/DD">
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Done" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-input>
              </div>

              <div class="col-6">
                <q-input
                  v-model="form.birthTime"
                  label="Time (24h)"
                  outlined
                  dense
                  readonly
                  class="cursor-pointer"
                >
                  <template v-slot:prepend><q-icon name="schedule" color="primary" /></template>
                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                    <q-time v-model="form.birthTime" format24h>
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Done" color="primary" flat />
                      </div>
                    </q-time>
                  </q-popup-proxy>
                </q-input>
              </div>
            </div>

            <!-- City Search with Autocomplete -->
            <q-select
              v-model="selectedCity"
              label="Place of Birth"
              outlined
              dense
              use-input
              fill-input
              hide-selected
              input-debounce="300"
              :options="cityOptions"
              @filter="filterCities"
              @update:model-value="onCitySelect"
              placeholder="Search City (e.g. New Delhi, Mumbai)..."
              :rules="[(val) => !!val || 'City required']"
            >
              <template v-slot:prepend><q-icon name="place" color="primary" /></template>
              <template v-slot:no-option>
                <q-item
                  ><q-item-section class="text-grey">{{
                    cityLoading ? 'Searching...' : 'Type at least 2 characters'
                  }}</q-item-section></q-item
                >
              </template>
              <template v-slot:option="scope">
                <q-item v-bind="scope.itemProps">
                  <q-item-section>
                    <q-item-label>{{ scope.opt.label }}</q-item-label>
                    <q-item-label caption>{{ scope.opt.subtext }}</q-item-label>
                  </q-item-section>
                </q-item>
              </template>
            </q-select>

            <!-- Advanced Coordinates Drawer -->
            <q-expansion-item
              dense
              dense-toggle
              icon="tune"
              label="Advanced Settings"
              header-class="text-caption text-grey-8"
            >
              <q-card class="bg-grey-2 q-pa-sm q-mt-xs rounded-borders">
                <div class="row q-col-gutter-xs">
                  <div class="col-4">
                    <q-input
                      v-model.number="form.latitude"
                      label="Lat"
                      outlined
                      dense
                      type="number"
                      step="any"
                      bg-color="white"
                    />
                  </div>
                  <div class="col-4">
                    <q-input
                      v-model.number="form.longitude"
                      label="Lon"
                      outlined
                      dense
                      type="number"
                      step="any"
                      bg-color="white"
                    />
                  </div>
                  <div class="col-4">
                    <q-input
                      v-model.number="form.timezone"
                      label="TZ"
                      outlined
                      dense
                      type="number"
                      step="any"
                      bg-color="white"
                    />
                  </div>
                </div>
              </q-card>
            </q-expansion-item>

            <q-btn
              type="submit"
              color="primary"
              size="lg"
              class="full-width rounded-borders text-bold"
              unelevated
              icon="auto_awesome"
              label="Generate Kundali"
            />
          </q-form>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAstroStore } from 'src/stores/astroStore'
import axios from 'axios'

const $q = useQuasar()
const router = useRouter()
const astroStore = useAstroStore()

const cityLoading = ref(false)
const selectedCity = ref('')
const cityOptions = ref([])

const form = reactive({ ...astroStore.userBirthDetails })

onMounted(() => {
  selectedCity.value = form.cityName
})

async function filterCities(val, update, abort) {
  if (val.length < 2) return abort()
  cityLoading.value = true
  try {
    const res = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: val,
        format: 'json',
        addressdetails: 1,
        limit: 5,
        accept_language: 'en',
      },
    })
    update(() => {
      cityOptions.value = res.data.map((item) => ({
        label: `${item.address.city || item.address.town || item.address.village || item.display_name.split(',')[0]}, ${item.address.country || ''}`,
        subtext: item.display_name,
        lat: parseFloat(item.lat),
        lon: parseFloat(item.lon),
      }))
    })
  } catch (err) {
    console.error('Error fetching city data:', err)
    abort()
  } finally {
    cityLoading.value = false
  }
}

function onCitySelect(opt) {
  if (!opt || typeof opt === 'string') return
  form.cityName = opt.label
  form.latitude = parseFloat(opt.lat.toFixed(4))
  form.longitude = parseFloat(opt.lon.toFixed(4))
  form.timezone =
    form.longitude >= 68 && form.longitude <= 97 && form.latitude >= 8 && form.latitude <= 37
      ? 5.5
      : Math.round((form.longitude / 15) * 2) / 2
}

function onSubmit() {
  astroStore.setBirthDetails(form)
  $q.notify({ type: 'positive', message: 'Birth details saved!' })
  router.push('/kundali-result')
}
</script>

<style scoped>
.rounded-borders {
  border-radius: 12px;
}
</style>
