<template>
  <div style="color: #5a0ce8" v-html=" errorMessage" v-if="formData.communityNotFound===true"></div>
  <div v-if="loggedIn" class="bets-container">
    <div class="card-header">
      <h4 style="text-align: center"><span
          v-if="formData.community !==null">Tippgemeinschaft {{ formData.community.name }}</span></h4>
      <h4 style="text-align: center"><span
          v-if="formData.competition !==null">Gebuchter Wettbewerb: {{ formData.competition.name }}</span></h4>
    </div>
    <div class="card-body">
      <h5>Mitglieder:</h5>
      <table class="table table-striped table-hover">
        <thead>
        <tr>
          <th>Benutzername</th>
          <th>Email</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="(tipper) in formData.tippers" :key="tipper.id">
          <td>{{ tipper.username }}</td>
          <td>{{ tipper.email }}</td>
        </tr>
        </tbody>
      </table>

    </div>
    <div class="card-body">
      <form @submit.prevent>
        <h5>Meine TippModi</h5>
        <table class="table table-striped table-hover">
          <thead>
          <tr>
            <th>Typ</th>
            <th>Name</th>
            <th>Deadline</th>
            <th v-if="formData.tippModusType==='ResultTipp'">Tendenz Punkte</th>
            <th v-if="formData.tippModusType==='ResultTipp'">Bonus Punkte</th>
            <th v-if="formData.tippModusType==='PointTipp'">Gesamte Punkte</th>
          </tr>
          </thead>
          <tbody>

          <tr v-for="(item) in formData.tippModi" :key="item.id">
            <td>{{ item.type }}</td>
            <td>{{ item.name }}</td>
            <td>{{ item.deadline }}</td>
            <td v-if="item.type==='ResultTipp'">{{ item.tendencyPoints }}</td>
            <td v-if="item.type==='ResultTipp'">{{ item.bonusPoints }}</td>
            <td v-if="item.type==='PointTipp'">{{ item.totalPoints }}</td>
          </tr>
          </tbody>
        </table>
      </form>
    </div>
  </div>
</template>
<script setup>
import {defineProps, onMounted, ref} from 'vue';
import {storeToRefs} from "pinia";
import {useUmsInfoStore} from "@/stores/umsInfoStore.js";
import CommunityDataService from "@/service/community/CommunityDataService.js";
import CommMembDataService from "@/service/community/CommMembDataService.js";
import TippModusDataService from "@/service/tipps/TippModusDataService.js";
import CompMembDataService from "@/service/competition/CompMembDataService.js";
import CompDataService from "@/service/competition/CompDataService.js";
import {useError} from '@/composables/useError.js';
import {saveMessage} from "@/util/errorMessages.js";
import TipperDataService from "../../../../service/community/TipperDataService.js";
// 2. Access the current path string (e.g., "/Bulitipper")
const umsInfoStore = useUmsInfoStore();
const {loggedIn, userId,defaultCompetitionId} = storeToRefs(umsInfoStore);
const props = defineProps({
  commName: {
    type: String,
    required: true
  }
})

let errorMessage = `<p>Die Tipprunde mit dem Kurznamen <b>${props.commName}</b> wurde nicht gefunden</p>
<p>Das kann folgende Ursachen haben:</p>
Der Link zur Tipprunde wurde falsch eingetippt. Bitte überprüfen Sie die Schreibweise.`;
const {setError} = useError();


const formData = ref(
    {
      community: null,
      competition: null,
      tippers: [],
      tippModi: [],
      tippModusType: null,
      communityNotFound: false
    }
)

const retrieveCommunity = async () => {
  console.info("retrieveCommunity()", props.commName);
  try {
    const response = await CommunityDataService.getByName(props.commName);
    if (response.status === 200) {
      formData.value.community = response.data;
      console.info(" formData.value.community::", formData.value.community.id);
      umsInfoStore.setPath(props.commName);
      umsInfoStore.setInvalidPath(false)
      umsInfoStore.setCommId(formData.value.community.id);

    } else {
      formData.value.communityNotFound = true;
      umsInfoStore.setPath(null);
      umsInfoStore.setInvalidPath(true);
    }
  } catch (e) {
    console.error(e);
    setError(saveMessage(e));

  }
}

const retrieveCommMemb = async () => {
  console.info("retrieveCommMemb()");
  try {
    const response = await CommMembDataService.findByCommIdAndTipperId(formData.value.community.id, userId.value);
    if (response.status === 200) {
      formData.value.commMemb = response.data[0];
      console.info(" formData.value.commMemb id::", formData.value.commMemb.id);

      umsInfoStore.setCommMembId(formData.value.commMemb.id);

    } else {
      formData.value.communityNotFound = true;
      umsInfoStore.setPath(null);
      umsInfoStore.setInvalidPath(true);
    }
  } catch (e) {
    console.error(e);
    setError(saveMessage(e));

  }
}

const retrieveCompetition = async () => {

  console.info("retrieveCompetition()", defaultCompetitionId.value);
  try {
    const response = await CompDataService.get(defaultCompetitionId.value);
    if (response.status === 200) {
      formData.value.competition = response.data;
      umsInfoStore.setCompId(formData.value.competition.id);
    }
  } catch (e) {
    console.error(e);
    setError(saveMessage(e));
  }
}

const retrieveTippers = async () => {
  console.info("retrieveTippers()", formData.value.community.id);
  try {
    const response = await TipperDataService.getForCommunity(formData.value.community.id);
    if (response.status === 200) {
      formData.value.tippers = response.data;
    }
  } catch (e) {
    console.error(e);
    setError(saveMessage(e));
  }
}


const retrieveTippModi = async () => {
  console.info("retrieveTippModi()", formData.value.community.id);
  try {
    const response = await TippModusDataService.getModiForCommunity(formData.value.community.id);
    if (response.status === 200) {
      formData.value.tippModi = response.data;
      response.data.forEach(modus => {
        console.log(JSON.stringify(modus));
      })
      if (formData.value.tippModi.length > 0) {
        formData.value.tippModusType = formData.value.tippModi[0].type;
      }
    }
  } catch (e) {
    console.error(e);
    setError(saveMessage(e));
  }
}

const retrieveCompMemb = async () => {
  try {
    const response = await CompMembDataService.findOne(formData.value.community.id, formData.value.competition.id);
    if (response.status === 200) {
      console.log("compMemb::", JSON.stringify(response.data));

      umsInfoStore.setCompMembId(response.data.id);
    }
  } catch (e) {
    console.error(e);
    setError(saveMessage(e));
  }
}
const changeItem = (item) => {
  console.info("changeItem()", item.name);
  let name = item.name;

  if (!name) {
    handleError('Name is required');
    return;
  }
  console.log('add modus:', JSON.stringify(item));

  let index = formData.value.tippModi.findIndex(modus => modus.name === name);
  if (index !== -1) {
    formData.value.tippModi.splice(index, 1);
  }
  formData.value.tippModi.push(item);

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
    await retrieveCommMemb();
    await retrieveCompetition();
    await retrieveTippModi();
    await retrieveTippers();
    await retrieveCompMemb();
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