<template>
  <div v-if="loggedIn && loaded" class="container mt-5">
    <!--  Form for Update -->
    <TippModusForm v-if="formData.isVisible"
                   v-bind:communityId="formData.community.id"
                   v-bind:tippModusTypes="tippModusTypes"
                   v-bind:tippModi="formData.tippModi"
                   v-bind:tippModusReference="tippModusReference"
                   v-bind:item="formData.editingItem" @save-item="handleSave"/>
    <!--  List for Read/Edit -->
    <TippModusList v-if="! formData.isVisible" v-bind:items="formData.tippModi"
                   @delete-item="handleDelete"
                   @create-item="handleCreate"
                   @edit-item="handleEdit"/>
  </div>


</template>

<script setup>
import {storeToRefs} from "pinia";
import {onMounted, ref} from 'vue';
import {useError} from '@/composables/useError.js';
import {saveMessage} from "@/util/errorMessages.js";
import {useUmsInfoStore} from "@/stores/umsInfoStore.js";
import CommunityDataService from "@/service/community/CommunityDataService.js";
import TippModusDataService from "@/service/tipps/TippModusDataService.js";

import TippModusForm from "./TippModusForm.vue";
import TippModusList from "./TippModusList.vue";
import {useMessage} from "@/composables/useMessage.js";

const {setMessage} = useMessage();
const {setError} = useError();
const umsInfoStore = useUmsInfoStore();
const {loggedIn, path} = storeToRefs(umsInfoStore);
const loaded = ref(false);
const tippModusReference = ref(null);
const tippModusTypes= ref(null);
const formData = ref(
    {
      community: null,
      tippModi: [],
      editingItem: null,
      isVisible: false,
    }
)

const handleCreate = (payload) => {
  // Set the community to be edited in the form
  formData.value.editingItem = null;
  formData.value.isVisible = payload.isVisible;
}

const handleEdit = (payload) => {
  formData.value.editingItem = {...payload.item};
  formData.value.isVisible = payload.isVisible;
}


const handleDelete = (payload) => {
  console.log("handleDelete", JSON.stringify(payload));
  if (window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
    // If the user confirms, proceed with the deletion logic
    confirmDelete(payload.item);
  }
}
const confirmDelete = async (item) => {

  try {
    console.log("confirmDelete", JSON.stringify(item));
    const response = await TippModusDataService.delete(item.id);
    if (response.status === 204) {
      await retrieveTippModiForCommunity();
      setMessage("Eintrag gelöscht");
    }
  } catch (err) {
    console.error("ERROR delete item", err.message);
    setError(saveMessage(err));
  }

}
const retrieveCommunity = async () => {
  console.info("retrieveCommunity()", path.value);
  try {
    const response = await CommunityDataService.getByName(path.value);
    if (response.status === 200) {
      formData.value.community = response.data;
    }
  } catch (e) {
    console.error(e);
    setError(saveMessage(e));

  }
}
const handleSave = async (payload) => {
  if (!payload.name) {
    handleError('Name is required');
    formData.value.isVisible = true;
    return;
  }
  console.log("handleSave:", JSON.stringify(payload));
  formData.value.isVisible = false;
  if (payload.id) {
    try {
       await TippModusDataService.update(payload.id, payload);
      await retrieveTippModiForCommunity();
    } catch (e) {
      console.error(e);
      setError(saveMessage(e));
    }
  } else {
    try {

    await TippModusDataService.create(payload);
      await retrieveTippModiForCommunity();
    } catch (e) {
      console.error(e);
      setError(saveMessage(e));
    }
  }
}

const retrieveTippModiForCommunity = async () => {
  console.info("retrieveTippModi()");
  try {
    const response = await TippModusDataService.getModiForCommunity(formData.value.community.id);
    if (response.status === 200) {
      formData.value.tippModi = response.data;
      console.log(JSON.stringify(formData.value.tippModi));
      if (formData.value.tippModi.length > 0) {
       tippModusReference.value = formData.value.tippModi[0];
      }
      loaded.value = true;
    }
  } catch (e) {
    console.error(e);
    setError(saveMessage(e));
  }
}
const fetchTippModi = async () => {
  try {
    const response = await TippModusDataService.getModiTypes();
    tippModusTypes.value = response.data;
  } catch (err) {
    console.error("ERROR retrieve tippModi", JSON.stringify(err));
    setError(saveMessage(err));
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

onMounted(async () => {
  console.log("onMounted()");
  await retrieveCommunity();
  if (loggedIn.value) {
    formData.value.communityNotFound = false;
    await retrieveTippModiForCommunity();
    await fetchTippModi();

  }
})
</script>
<style scoped>
.bets-container {
  max-width: 850px;
  margin: 2rem auto;
  padding: 1.5rem;
  border: 1px solid #ccc;
  border-radius: 8px;
}
</style>