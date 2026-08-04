<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" />

        <q-toolbar-title class="text-weight-bold row items-center">
          <q-icon name="auto_awesome" size="sm" class="q-mr-sm" />
          Kundali Dekho
        </q-toolbar-title>

        <q-btn
          flat
          round
          dense
          :icon="$q.dark.isActive ? 'light_mode' : 'dark_mode'"
          @click="toggleDarkMode"
        />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered class="bg-grey-1">
      <q-list>
        <q-item-label header class="text-weight-bold text-uppercase text-grey-8">
          Navigation
        </q-item-label>

        <q-item
          v-for="nav in navList"
          :key="nav.title"
          clickable
          v-ripple
          :to="nav.to"
          exact
          active-class="text-primary bg-blue-1 text-bold"
        >
          <q-item-section v-if="nav.icon" avatar>
            <q-icon :name="nav.icon" />
          </q-item-section>

          <q-item-section>
            <q-item-label>{{ nav.title }}</q-item-label>
            <q-item-label caption>{{ nav.caption }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-separator class="q-my-md" />

        <q-item-label header class="text-weight-bold text-uppercase text-grey-8">
          Quick Actions
        </q-item-label>

        <q-item clickable v-ripple @click="clearStoredData">
          <q-item-section avatar>
            <q-icon name="delete_sweep" color="negative" />
          </q-item-section>

          <q-item-section class="text-negative">
            <q-item-label>Reset Form Data</q-item-label>
            <q-item-label caption>Clear saved details</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()

const navList = [
  {
    title: 'Birth Details',
    caption: 'Enter birth date, time & city',
    icon: 'edit_calendar',
    to: '/',
  },
  {
    title: 'Kundali Result',
    caption: 'View Charts, Planets & Dasha',
    icon: 'auto_graph',
    to: '/kundali-result',
  },
]

const leftDrawerOpen = ref(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

function toggleDarkMode() {
  $q.dark.toggle()
}

function clearStoredData() {
  $q.dialog({
    title: 'Confirm Reset',
    message: 'Are you sure you want to clear saved birth details and cooldown timers?',
    cancel: true,
    persistent: true,
  }).onOk(() => {
    localStorage.removeItem('user_birth_details')
    localStorage.removeItem('astro_cooldown_until')
    window.location.reload()
  })
}
</script>
