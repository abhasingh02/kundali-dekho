import axios from 'axios'

const BASE_URL = process.env.DEV
  ? '/api-proxy/api/v2/vedic'
  : process.env.FREEASTRO_API_URL || 'https://api.freeastroapi.com/api/v2/vedic'

const API_KEY = process.env.FREEASTRO_API_KEY || import.meta.env.VITE_FREEASTRO_API_KEY

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY,
  },
})

export function buildV2Payload(form) {
  const dateStr = form.birthDate || '1987/03/02'
  const dateParts = dateStr.includes('/') ? dateStr.split('/') : dateStr.split('-')
  const [year, month, day] = dateParts.map((n) => parseInt(n, 10))

  const timeStr = form.birthTime || '09:15'
  const [hour, minute] = timeStr.split(':').map((n) => parseInt(n, 10))

  const lat = parseFloat(form.lat ?? form.latitude ?? 19.076)
  const lng = parseFloat(form.lng ?? form.longitude ?? 72.8777)

  return {
    year,
    month,
    day,
    hour,
    minute,
    city: form.cityName ? form.cityName.split(',')[0].trim() : form.city || 'Mumbai',
    lat: isNaN(lat) ? 19.076 : lat,
    lng: isNaN(lng) ? 72.8777 : lng,
    tz_str: form.tz_str || 'Asia/Kolkata',
    ayanamsha: form.ayanamsha || 'lahiri',
    house_system: 'whole_sign',
    node_type: 'mean',
  }
}

// Visual Chart API
export async function fetchVedicVisualChart(basePayload, chartStyle = 'north_indian') {
  const visualPayload = {
    ...basePayload,
    divisions: [1, 9],
    chart_style: (chartStyle || 'north_indian').toLowerCase(),
    format: 'svg',
    size: 700,
    theme_type: 'light',
    body_types: ['ascendant', 'classical_grahas', 'nodes', 'outer_planets'],
    ascendant_text_color: '#0B7285',
    display_settings: {
      ascendant: true,
      rahu: true,
      ketu: true,
      uranus: true,
      neptune: true,
      pluto: true,
      sign_labels: true,
    },
  }

  const res = await apiClient.post('/visual/chart', visualPayload, { responseType: 'text' })
  return res.data
}

// Calculations API
export async function fetchVedicCalculate(basePayload) {
  const calcPayload = {
    ...basePayload,
    vargas: [1, 9],
    include_yogas: true,
    include_panchang: true,
    include_shadbala: true,
    dasha_levels: 2,
  }

  const res = await apiClient.post('/calculate', calcPayload)
  return res.data
}

// Vedic Dasha API
export async function fetchVedicDasha(basePayload, levels = 3, referenceDate = null) {
  const refDate = referenceDate || new Date().toISOString().split('T')[0]
  const dashaPayload = {
    ...basePayload,
    levels,
    reference_date: refDate,
  }

  const res = await apiClient.post('/dasha', dashaPayload)
  return res.data
}

// Vedic Strength API
export async function fetchVedicStrength(basePayload) {
  const res = await apiClient.post('/strength', basePayload)
  return res.data
}
