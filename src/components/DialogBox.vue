<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { PhX } from '@phosphor-icons/vue'

defineProps<{ title: string }>()
defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" aria-labelledby="modal-heading" @close="$emit('close')" @click.self="dialog?.close()">
    <div class="dialog-body">
      <div class="line">
        <h2 id="modal-heading">{{ title }}</h2>
        <button aria-label="Close" @click="dialog?.close()"><PhX :size="24" /></button>
      </div>
      <slot />
    </div>
  </dialog>
</template>
