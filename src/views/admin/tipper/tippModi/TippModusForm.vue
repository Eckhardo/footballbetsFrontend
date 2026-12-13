<template>
  <div class="bets-container">
    <h5>TippModus {{ editing ? 'ändern' : 'hinzufügen' }}</h5>
    <form @submit.prevent="handleSubmit">
      <div class="row g-4 mb-3">
        <div class="col-auto">
          <label for="name" class="form-label  fw-bold">Type</label>
          <select id="compId" class="form-select  w-auto border border-3 " v-model="selectedType"
                  @change="handleTypeChange" required>
            <option v-for="modus in currentModi" :value="modus" :key="modus.type">
              {{ modus.type }}
            </option>
          </select>
        </div>
        <div class="col-auto">
          <label for="name" class="form-label  fw-bold">Name</label>
          <input type="text" required class="form-control  w-auto border border-3 " id="name"
                 v-model="formData.name" placeholder="New Name" v-on:focusout="validate"
          >
        </div>
        <div class="col-auto">
          <label for="deadline" class="form-label  fw-bold">Deadline (Minuten vor Spielbeginn)</label>
          <input type="number" class="form-control  w-auto border border-3 " id="deadline"
                 v-model="formData.deadline" min="0">
        </div>
        <div v-if="selectedType.type==='ResultTipp'" class="col-auto">
          <label for="tendencyPoints" class="form-label  fw-bold">Tendenz Punkte</label>
          <input type="number" class="form-control  w-auto border border-3 " id="tendencyPoints"
                 v-model="formData.tendencyPoints" min="1">
        </div>
        <div v-if="selectedType.type==='ResultTipp'" class="col-auto">
          <label for="bonusPoints" class="form-label  fw-bold">Bonus Punkte</label>
          <input type="number" class="form-control  w-auto border border-3 " id="bonusPoints"
                 v-model="formData.bonusPoints" min="0">
        </div>

        <div v-if="selectedType.type==='PointTipp'" class="col-auto">
          <label for="totalPoints" class="form-label  fw-bold">Gesamte Punkte</label>
          <input type="number" class="form-control  w-auto border border-3 " id="totalPoints"
                 v-model="formData.totalPoints" min="1">
        </div>
      </div>
      <div class="mb-3  p-3 ">
        <button type="submit" class="btn btn-primary">
          Speichern
        </button>
      </div>
    </form>
  </div>
</template>
<script setup>
import {defineEmits, defineProps, ref, toRef, watch} from 'vue'
import {saveMessage} from "@/util/errorMessages.js";
// Define props using macro (no import needed)
const props = defineProps({
  item: {
    type: Object,
    required: false
  },
  tippModi: {
    type: Array,
    default: () => []
  },
  communityId:{
    type: Number,
    required: true
  }
});

const initialForm = {
  id: '',
  modus:'',
  name: '',
  type: '',
  deadline: 0,
  communityId: '',
  selectedTippModus: '',
  bonusPoints: '',
  totalPoints: ''
};
const editing = ref(false);
const selectedType=ref(null);
// Initialize with a shallow copy
const formData = ref({...initialForm})

const currentModi = toRef(props, 'tippModi');
const commId = toRef(props, 'communityId');

const resetForm = () => {
  // Simple and clean reset
  formData.value = {...initialForm}
}
const emit = defineEmits(['save-item']);


const handleSubmit = () => {

  emit('save-item', formData.value)

}
const validate = (value) => {
  if (isDuplicate(value)) {
    handleError('Name is not unique');
  }
}

const handleError = (message) => {
  const error = {
    response: {
      data: {
        detail: message
      }
    }
  }
  setError(saveMessage(error));
}
const handleTypeChange=(event)=>{
  console.log("selectedType:", JSON.stringify(selectedType.value));
   formData.value=selectedType.value;
}

const isDuplicate = (name) => {
  for (const modus in currentModi.value) {
    if (modus.name === name) {
      return true;
    }
  }
  return false;
}

// Watcher reagiert auf Änderungen des übergebenen Objekts
watch(
    () => props.item,
    (newItem) => {
      if (newItem) {
        console.log(":new item", JSON.stringify(newItem));
        // Tiefenkopie erstellen, um Referenzen zu trennen
        formData.value = {...newItem};
        editing.value = true;
      } else {
        console.log("newItem");
        resetForm();
        editing.value = false;
        formData.communityId =commId;
        selectedType.value=currentModi.value[0];

      }
    },
    {immediate: true, deep: true}
)
</script>
<style scoped>

</style>