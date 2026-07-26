<template>
  <AppHeader @new="newCharacter" @import-file="(f) => doImport(f)" />
  <main>
    <PreviewPanel />
    <FormPanel />
  </main>
  <SimpleToast />
</template>

<script setup lang="ts">
import AppHeader from "./components/AppHeader.vue";
import FormPanel from "./components/FormPanel.vue";
import PreviewPanel from "./components/PreviewPanel.vue";
import SimpleToast from "./components/SimpleToast.vue";
import { useCharacter } from "./composables/useCharacter";

const { doImport, newCharacter } = useCharacter();
</script>

<style scoped>
main > * {
  padding: 24px;
}
main::after {
  content: "";
  clear: both;
}
@media (min-width: 860px) {
  main > :first-child {
    float: left;
  }
  main > * {
    padding: 0 24px 24px;
  }
}
</style>
