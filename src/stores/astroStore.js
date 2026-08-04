import { defineStore } from 'pinia'
import {
  buildV2Payload,
  fetchVedicVisualChart,
  fetchVedicCalculate,
  fetchVedicDasha,
  fetchVedicStrength,
} from 'src/services/astroApi'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const useAstroStore = defineStore('astro', {
  state: () => ({
    userBirthDetails: JSON.parse(localStorage.getItem('user_birth_details')) || {
      name: 'Abha',
      gender: 'female',
      birthDate: '1987/03/02',
      birthTime: '09:15',
      cityName: 'Gorakhpur, India',
      latitude: 26.7606,
      longitude: 83.3732,
      tz_str: 'Asia/Kolkata',
      ayanamsha: 'lahiri',
      chartStyle: 'north_indian',
    },
    svgChart: null,
    calculations: null,
    dashaData: null,
    strengthData: null,
    loading: false,
    error: null,
    cooldownUntil: parseInt(localStorage.getItem('astro_cooldown_until') || '0', 10),
  }),

  getters: {
    planetsList(state) {
      const bodies = state.calculations?.vargas?.d1?.bodies || state.calculations?.bodies
      if (!bodies) return []

      return Object.entries(bodies).map(([key, item]) => ({
        key,
        name: item.name || key,
        sign: item.sign || item.zodiac_sign || '-',
        degree: typeof item.degree === 'number' ? item.degree : item.norm_degree || 0,
        house: item.house || item.house_number || '-',
      }))
    },
  },

  actions: {
    setBirthDetails(details) {
      this.userBirthDetails = { ...details }
      localStorage.setItem('user_birth_details', JSON.stringify(details))
    },

    async fetchAllKundaliData(force = false) {
      const remainingSeconds = Math.ceil((this.cooldownUntil - Date.now()) / 1000)
      if (remainingSeconds > 0 && !force) {
        this.error = `Rate limit active. Please wait ${remainingSeconds} seconds.`
        return
      }

      if (this.loading) return

      this.loading = true
      this.error = null

      try {
        const payload = buildV2Payload(this.userBirthDetails)

        // 1. Fetch Visual SVG Chart
        this.svgChart = await fetchVedicVisualChart(payload, this.userBirthDetails.chartStyle)
        await delay(300)

        // 2. Fetch Calculations
        this.calculations = await fetchVedicCalculate(payload)
        await delay(300)

        // 3. Fetch Dasha Details
        this.dashaData = await fetchVedicDasha(payload, 3)
        await delay(300)

        // 4. Fetch Planetary Strength Details
        this.strengthData = await fetchVedicStrength(payload)
      } catch (err) {
        if (err.response?.status === 422) {
          const details = err.response.data?.detail
          console.error('FastAPI Validation Error Details:', details)
          this.error = 'Validation error (422): Check console for invalid payload fields.'
        } else if (err.response?.status === 429) {
          const retryHeader = err.response.headers['retry-after']
          const retrySeconds = retryHeader ? parseInt(retryHeader, 10) : 25
          this.cooldownUntil = Date.now() + retrySeconds * 1000
          localStorage.setItem('astro_cooldown_until', this.cooldownUntil.toString())
          this.error = `Rate limit reached. Please wait ${retrySeconds} seconds.`
        } else {
          this.error = err.response?.data?.message || err.message || 'Failed to fetch Kundali data.'
        }
      } finally {
        this.loading = false
      }
    },
  },
})
